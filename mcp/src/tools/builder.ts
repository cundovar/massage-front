import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getPublicPagePath } from "@/lib/page-paths";
import type { PageSection } from "@/lib/api-admin";
import { api, ApiError, revalidate } from "../api";
import { BuilderSession, type Operation, type PageExport, type SitePage } from "../builder";
import { capture, VIEWPORTS, type Device } from "../capture";
import { config } from "../config";
import { addTool, text, type ToolContent } from "./helpers";

interface SiteBuilderData {
  project: Record<string, unknown> | null;
  updatedAt: string | null;
  pages: SitePage[];
}

interface VersionSummary {
  id: number;
  status: "draft" | "published" | "archived";
  label: string | null;
  author: string;
  source: string;
  pages: Array<{ id: number; slug: string }>;
  stale: boolean;
  previewToken: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

interface VersionDetail extends VersionSummary {
  project: Record<string, unknown>;
}

interface Workspace {
  session: BuilderSession;
  site: SiteBuilderData;
  page: SitePage;
  version: VersionDetail | null;
  sections: PageSection[];
  notes: string[];
}

const slug = z.string().min(1).describe("Page du site, par exemple « home » (accueil), « soins », « contact ».");
const versionId = z.number().int().positive();
const target = z.string().min(1).describe("« racine », un chemin de builder_ouvrir comme « 0.2.1 », ou un sélecteur CSS qui désigne un seul élément, comme « .hm-hero h1 ».");
const position = z.enum(["dedans_fin", "dedans_debut", "avant", "apres"]).optional().describe("Place par rapport à la cible. Par défaut : dedans_fin.");

const operation = z.discriminatedUnion("op", [
  z.object({ op: z.literal("remplacer_page"), html: z.string() }).describe("Remplace tout le contenu de la page."),
  z.object({ op: z.literal("ajouter"), html: z.string().optional(), bloc: z.string().optional(), cible: target.optional(), position }).describe("Ajoute du HTML ou un bloc de builder_blocs."),
  z.object({ op: z.literal("remplacer"), cible: target, html: z.string() }).describe("Remplace un élément par du HTML."),
  z.object({ op: z.literal("supprimer"), cible: target }),
  z.object({ op: z.literal("deplacer"), cible: target, vers: target, position }),
  z.object({ op: z.literal("contenu"), cible: target, html: z.string() }).describe("Remplace l'intérieur d'un élément : texte ou HTML."),
  z.object({ op: z.literal("attributs"), cible: target, attributs: z.record(z.string().nullable()) }).describe("Définit des attributs (href, src, alt, data-animate…). null retire l'attribut."),
  z.object({ op: z.literal("classes"), cible: target, ajouter: z.array(z.string()).optional(), retirer: z.array(z.string()).optional() }),
  z.object({ op: z.literal("style"), cible: target, style: z.record(z.string().nullable()) }).describe("Style propre à cet élément. null retire la propriété."),
  z.object({ op: z.literal("regle_css"), selecteur: z.string().min(1), style: z.record(z.string()).nullable(), media: z.string().optional() }).describe(
    "Crée ou complète une règle CSS de classe, partagée par toutes les pages. « media » comme « (max-width: 767px) ». style null supprime la règle.",
  ),
  z.object({ op: z.literal("importer_sections") }).describe("Remplace la page par ses blocs de l'ancien éditeur."),
]);

function previewUrl(version: VersionSummary, pageSlug: string): string {
  return `${config.frontendUrl}/apercu/${version.previewToken}/${encodeURIComponent(pageSlug)}`;
}

function describeVersion(version: VersionSummary) {
  const { previewToken: _token, ...rest } = version;
  return { ...rest, apercus: version.pages.map((page) => previewUrl(version, page.slug)) };
}

async function openWorkspace(pageSlug: string, id: number | undefined): Promise<Workspace> {
  const site = await api<SiteBuilderData>("GET", "/api/admin/site-builder");
  const page = site.pages.find((candidate) => candidate.slug === pageSlug);
  if (!page) {
    throw new Error(`Page « ${pageSlug} » introuvable. Pages : ${site.pages.map((candidate) => candidate.slug).join(", ")}.`);
  }

  const version = id === undefined ? null : await api<VersionDetail>("GET", `/api/admin/site-builder/versions/${id}`);
  const session = BuilderSession.open(version?.project ?? site.project, site.pages);
  const notes: string[] = [];
  let sections: PageSection[] = [];

  try {
    const empty = session.selectPage(page.id);
    ({ sections } = await api<{ sections: PageSection[] }>("GET", `/api/admin/pages/${encodeURIComponent(pageSlug)}`));

    // Comme l'éditeur du back-office : une page jamais ouverte reprend ses blocs de l'ancien éditeur.
    if (empty && sections.length > 0) {
      const unsupported = session.importSections(sections);
      notes.push("Page jamais ouverte dans le page builder : son contenu vient d'être repris de l'ancien éditeur.");
      if (unsupported.length > 0) {
        notes.push(`Blocs à refaire à la main : ${unsupported.join(", ")}.`);
      }
    }
  } catch (error) {
    session.destroy();
    throw error;
  }

  if (version?.stale) {
    notes.push("Ce brouillon part d'un site qui a changé depuis : le publier demandera « forcer » et écrasera ces changements. Mieux vaut repartir d'un nouveau brouillon.");
  }

  return { session, site, page, version, sections, notes };
}

/** As the editor does: the edited page and every page already online are exported again, since they share their CSS. */
function exportPages(workspace: Workspace): Record<string, PageExport> {
  const ids = new Set<number>([workspace.page.id]);
  workspace.site.pages.filter((page) => page.publishedInBuilder).forEach((page) => ids.add(page.id));
  workspace.version?.pages.forEach((page) => ids.add(page.id));

  const pages: Record<string, PageExport> = {};
  for (const id of ids) {
    const exported = workspace.session.hasPage(id) ? workspace.session.export(id) : null;
    if (exported) {
      pages[String(id)] = exported;
    }
  }
  return pages;
}

export function registerBuilderTools(server: McpServer): void {
  addTool(server, {
    name: "builder_ouvrir",
    title: "Lire une page du page builder",
    description:
      "Structure d'une page dans le page builder GrapesJS : une ligne par élément, avec son chemin (0, 0.1, 0.1.2…), sa balise, ses classes et le début de son texte. Sans versionId, lit le site en ligne ; avec, lit ce brouillon ou cette archive. À appeler avant builder_modifier, et après chaque modification si vous réutilisez des chemins.",
    input: {
      slug,
      versionId: versionId.optional().describe("Brouillon ou archive à lire. Par défaut : le site en ligne."),
      cible: target.optional().describe("Ne détailler que cet élément."),
      profondeur: z.number().int().min(1).max(20).optional().describe("Niveaux d'imbrication affichés. Par défaut 6."),
    },
    readOnly: true,
    run: async ({ slug, versionId, cible, profondeur }) => {
      const workspace = await openWorkspace(slug, versionId);
      try {
        return {
          page: workspace.page,
          version: workspace.version ? describeVersion(workspace.version) : "site en ligne",
          notes: workspace.notes,
          structure: workspace.session.outline(cible, profondeur),
        };
      } finally {
        workspace.session.destroy();
      }
    },
  });

  addTool(server, {
    name: "builder_html",
    title: "Lire le HTML",
    description: "HTML exact d'une page du page builder ou d'un de ses éléments, et au besoin les règles CSS dont le sélecteur contient un filtre.",
    input: {
      slug,
      versionId: versionId.optional(),
      cible: target.optional(),
      css: z.string().optional().describe("Renvoie aussi les règles CSS dont le sélecteur contient ce texte, par exemple « .hm-hero ». « * » pour toutes."),
    },
    readOnly: true,
    run: async ({ slug, versionId, cible, css }) => {
      const workspace = await openWorkspace(slug, versionId);
      try {
        return {
          html: workspace.session.html(cible),
          ...(css === undefined ? {} : { css: workspace.session.css(css === "*" ? undefined : css) }),
        };
      } finally {
        workspace.session.destroy();
      }
    },
  });

  addTool(server, {
    name: "builder_blocs",
    title: "Blocs disponibles",
    description:
      "Blocs prêts à l'emploi du page builder, les mêmes que dans l'éditeur du back-office. Les blocs hm-slider, hm-contact et hm-map sont automatiques : le site les remplit depuis les réglages. Les classes hm-* suivent le thème du site (couleurs, polices, mode sombre) : préférez-les à des couleurs fixes.",
    input: {},
    readOnly: true,
    run: async () => {
      const session = BuilderSession.open(null, []);
      try {
        return session.blocks();
      } finally {
        session.destroy();
      }
    },
  });

  addTool(server, {
    name: "builder_modifier",
    title: "Modifier une page (brouillon)",
    description:
      "Applique des modifications à une page avec le moteur GrapesJS et les enregistre dans un BROUILLON : rien ne change sur le site public. Sans versionId, crée un brouillon à partir du site en ligne ; avec, poursuit ce brouillon. Les opérations s'appliquent dans l'ordre et les chemins sont recalculés après chacune : en cas de doute, ciblez par sélecteur CSS. Si une opération échoue, rien n'est enregistré. La réponse donne l'identifiant du brouillon, son adresse d'aperçu et la nouvelle structure. Le HTML est nettoyé à l'enregistrement : pas de script, ni d'attribut d'événement.",
    input: {
      slug,
      operations: z.array(operation).min(1),
      versionId: versionId.optional().describe("Brouillon à poursuivre. Par défaut : nouveau brouillon depuis le site en ligne."),
      libelle: z.string().max(160).optional().describe("Nom court du brouillon, par exemple « Nouveau hero page soins »."),
    },
    run: async ({ slug, operations, versionId, libelle }) => {
      const workspace = await openWorkspace(slug, versionId);
      try {
        if (workspace.version && workspace.version.status !== "draft") {
          throw new Error("Cette version n'est pas un brouillon. Lancez builder_modifier sans versionId pour créer un brouillon depuis le site en ligne.");
        }

        workspace.notes.push(...workspace.session.apply(operations as Operation[], workspace.sections));

        const body = {
          project: workspace.session.projectData(),
          pages: exportPages(workspace),
          ...(libelle === undefined ? {} : { label: libelle }),
        };
        const saved = workspace.version
          ? await api<VersionSummary>("PUT", `/api/admin/site-builder/versions/${workspace.version.id}`, body)
          : await api<VersionSummary>("POST", "/api/admin/site-builder/versions", {
              ...body,
              label: libelle ?? `Modification de « ${workspace.page.title} »`,
              source: "mcp",
              baseUpdatedAt: workspace.site.updatedAt,
            });

        return {
          brouillon: describeVersion(saved),
          apercu: previewUrl(saved, slug),
          notes: workspace.notes,
          suite: "Vérifiez le rendu avec builder_capturer (versionId du brouillon), puis publiez avec builder_publier quand la personne le demande.",
          structure: workspace.session.outline(),
        };
      } finally {
        workspace.session.destroy();
      }
    },
  });

  addTool(server, {
    name: "builder_versions",
    title: "Lister les versions",
    description: "Versions du page builder : brouillons (draft), version en ligne (published) et archives (archived), avec leur auteur, leurs pages et leurs adresses d'aperçu. « stale » signale un brouillon dépassé par une modification du site.",
    input: {},
    readOnly: true,
    run: async () => (await api<{ items: VersionSummary[] }>("GET", "/api/admin/site-builder/versions")).items.map(describeVersion),
  });

  addTool(server, {
    name: "builder_capturer",
    title: "Capturer et vérifier le rendu",
    description:
      "Ouvre la page dans un vrai navigateur, rendue par le site Next.js, et renvoie une capture d'écran avec un contrôle : débordement horizontal, images cassées ou sans texte alternatif, erreurs de la console, requêtes en échec. Avec versionId, capture l'aperçu de ce brouillon ou de cette archive ; sans, le site en ligne. Vérifiez au moins ordinateur et telephone après une modification de mise en page.",
    input: {
      slug,
      versionId: versionId.optional(),
      appareil: z.enum(Object.keys(VIEWPORTS) as [Device, ...Device[]]).optional().describe("Par défaut : ordinateur (1280 px). tablette : 768 px, telephone : 375 px."),
      etendue: z.enum(["ecran", "page"]).optional().describe("« ecran » : la hauteur d'un écran. « page » (par défaut) : la page, jusqu'à 4000 px par capture."),
      decalage: z.number().int().min(0).optional().describe("Position verticale de départ en pixels, pour capturer la suite d'une longue page."),
      selecteur: z.string().optional().describe("Sélecteur CSS d'un élément à capturer seul, par exemple « .hm-hero »."),
    },
    readOnly: true,
    run: async ({ slug, versionId, appareil, etendue, decalage, selecteur }): Promise<ToolContent> => {
      let url = `${config.frontendUrl}${getPublicPagePath(slug)}`;
      if (versionId !== undefined) {
        const versions = (await api<{ items: VersionSummary[] }>("GET", "/api/admin/site-builder/versions")).items;
        const version = versions.find((candidate) => candidate.id === versionId);
        if (!version) {
          throw new Error(`Version ${versionId} introuvable.`);
        }
        url = previewUrl(version, slug);
      }

      const { image, report } = await capture({
        url,
        device: appareil ?? "ordinateur",
        fullPage: (etendue ?? "page") === "page",
        offset: decalage ?? 0,
        selector: selecteur,
      });

      return [...text(report), { type: "image", data: image.toString("base64"), mimeType: "image/jpeg" }];
    },
  });

  addTool(server, {
    name: "builder_publier",
    title: "Mettre en ligne une version",
    description:
      "Met en ligne un brouillon, ou restaure une archive : ses pages remplacent celles du site public et la version en ligne précédente est archivée. Action visible par les visiteurs : à faire seulement quand la personne le demande, après avoir vérifié l'aperçu. Pour annuler, publiez l'archive précédente. Restaurer une archive ne retire pas les pages mises en ligne après elle.",
    input: {
      versionId,
      forcer: z.boolean().optional().describe("Publier un brouillon dépassé, en écrasant les modifications faites sur le site depuis sa création. À confirmer avec la personne."),
    },
    destructive: true,
    run: async ({ versionId, forcer }) => {
      if (!config.allowPublish) {
        throw new Error("La mise en ligne par l'IA est désactivée sur ce serveur (MCP_ALLOW_PUBLISH=false). Publiez depuis le back-office.");
      }

      try {
        const published = await api<VersionSummary & { slugs: string[] }>("POST", `/api/admin/site-builder/versions/${versionId}/publish`, { force: forcer === true });
        await revalidate(published.slugs.map(getPublicPagePath));

        return {
          enLigne: published.slugs.map((pageSlug) => `${config.frontendUrl}${getPublicPagePath(pageSlug)}`),
          version: describeVersion(published),
        };
      } catch (error) {
        if (error instanceof ApiError && error.status === 409) {
          throw new Error(`${error.message} (builder_versions montre l'état des versions.)`);
        }
        throw error;
      }
    },
  });

  addTool(server, {
    name: "builder_supprimer_version",
    title: "Supprimer une version",
    description: "Supprime définitivement un brouillon ou une archive. La version en ligne ne peut pas être supprimée.",
    input: { versionId },
    destructive: true,
    run: ({ versionId }) => api("DELETE", `/api/admin/site-builder/versions/${versionId}`),
  });
}
