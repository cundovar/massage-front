import { chromium, type Browser } from "playwright";

export const VIEWPORTS = {
  ordinateur: { width: 1280, height: 800 },
  tablette: { width: 768, height: 1024 },
  telephone: { width: 375, height: 812 },
} as const;

export type Device = keyof typeof VIEWPORTS;

/** Au-delà, l'image devient illisible pour le modèle : la suite se capture avec « decalage ». */
const MAX_HEIGHT = 4000;

export interface CaptureOptions {
  url: string;
  device: Device;
  fullPage: boolean;
  offset: number;
  selector?: string;
}

export interface CaptureResult {
  image: Buffer;
  report: {
    url: string;
    status: number | null;
    appareil: Device;
    hauteurPage: number;
    zoneCapturee: { y: number; hauteur: number };
    suite: string | null;
    debordementHorizontal: boolean;
    elementsQuiDebordent: string[];
    imagesCassees: string[];
    imagesSansAlt: number;
    titresH1: number;
    erreursConsole: string[];
    requetesEchouees: string[];
  };
}

let browser: Promise<Browser> | null = null;

function getBrowser(): Promise<Browser> {
  browser ??= chromium.launch({ args: ["--no-sandbox"], executablePath: process.env.CHROMIUM_PATH || undefined }).catch((error: unknown) => {
    browser = null;
    throw new Error(`Navigateur de capture indisponible : ${error instanceof Error ? error.message.split("\n")[0] : String(error)}`);
  });
  return browser;
}

export async function closeBrowser(): Promise<void> {
  const running = browser;
  browser = null;
  await (await running?.catch(() => null))?.close();
}

/** Opens the page as a visitor would, checks it and takes a picture of it. */
export async function capture(options: CaptureOptions): Promise<CaptureResult> {
  const viewport = VIEWPORTS[options.device];
  const context = await (await getBrowser()).newContext({
    viewport,
    deviceScaleFactor: 1,
    isMobile: options.device === "telephone",
    hasTouch: options.device !== "ordinateur",
    locale: "fr-FR",
  });

  try {
    const page = await context.newPage();
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text().slice(0, 300));
      }
    });
    page.on("pageerror", (error) => consoleErrors.push(error.message.slice(0, 300)));
    page.on("requestfailed", (request) => failedRequests.push(`${request.url()} (${request.failure()?.errorText ?? "échec"})`));
    page.on("response", (response) => {
      if (response.status() >= 400) {
        failedRequests.push(`${response.url()} (${response.status()})`);
      }
    });

    const response = await page.goto(options.url, { waitUntil: "load", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => undefined);

    // Les animations d'apparition ne se déclenchent qu'au défilement : la page est parcourue une fois.
    await page.evaluate(async () => {
      const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 80));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(700);

    const checks = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      const describe = (element: Element) => {
        const classes = typeof element.className === "string" && element.className ? `.${element.className.trim().split(/\s+/).slice(0, 3).join(".")}` : "";
        return `${element.tagName.toLowerCase()}${classes}`;
      };
      const overflowing = [...document.querySelectorAll("main *")]
        .filter((element) => {
          const box = element.getBoundingClientRect();
          return box.width > 0 && (box.right > width + 1 || box.left < -1);
        })
        .slice(0, 8)
        .map(describe);
      const images = [...document.querySelectorAll("main img")] as HTMLImageElement[];

      return {
        pageHeight: document.documentElement.scrollHeight,
        horizontalOverflow: document.documentElement.scrollWidth > width + 1,
        overflowing,
        brokenImages: images.filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.currentSrc || image.src).slice(0, 10),
        imagesWithoutAlt: images.filter((image) => !image.hasAttribute("alt")).length,
        h1Count: document.querySelectorAll("h1").length,
      };
    });

    let image: Buffer;
    let zone: { y: number; hauteur: number } = { y: 0, hauteur: viewport.height };

    if (options.selector) {
      const element = page.locator(options.selector).first();
      if ((await element.count()) === 0) {
        throw new Error(`Aucun élément « ${options.selector} » sur la page affichée.`);
      }
      await element.scrollIntoViewIfNeeded();
      const box = await element.boundingBox();
      image = await element.screenshot({ type: "jpeg", quality: 72 });
      zone = { y: Math.round((box?.y ?? 0) + (await page.evaluate(() => window.scrollY))), hauteur: Math.round(box?.height ?? 0) };
    } else {
      const y = Math.min(Math.max(0, options.offset), Math.max(0, checks.pageHeight - 1));
      const height = options.fullPage ? Math.min(MAX_HEIGHT, checks.pageHeight - y) : Math.min(viewport.height, checks.pageHeight - y);
      zone = { y, hauteur: height };
      image = await page.screenshot({ type: "jpeg", quality: 72, fullPage: true, clip: { x: 0, y, width: viewport.width, height } });
    }

    const end = zone.y + zone.hauteur;

    return {
      image,
      report: {
        url: options.url,
        status: response?.status() ?? null,
        appareil: options.device,
        hauteurPage: checks.pageHeight,
        zoneCapturee: zone,
        suite: !options.selector && end < checks.pageHeight ? `La page continue : relancez avec decalage=${end}.` : null,
        debordementHorizontal: checks.horizontalOverflow,
        elementsQuiDebordent: checks.overflowing,
        imagesCassees: checks.brokenImages,
        imagesSansAlt: checks.imagesWithoutAlt,
        titresH1: checks.h1Count,
        erreursConsole: [...new Set(consoleErrors)].slice(0, 10),
        requetesEchouees: [...new Set(failedRequests)].slice(0, 10),
      },
    };
  } finally {
    await context.close();
  }
}
