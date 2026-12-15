"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { hexToRgb, prefersDarkText } from "@/lib/color";
import { FALLBACK_SETTINGS } from "@/lib/defaultContent";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import type { PublicSettings } from "@/types/settings";

function isInternalUrl(url: string): boolean {
  return url.startsWith("/");
}

function getFooterClassName(themePreset: PublicSettings["appearance"]["themePreset"]): string {
  const themeClasses: Record<PublicSettings["appearance"]["themePreset"], string> = {
    helene: "footer-theme-helene",
    ayurveda: "footer-theme-ayurveda",
    "spa-luxe": "footer-theme-spa-luxe",
    nature: "footer-theme-nature",
    zen: "footer-theme-zen",
    energique: "footer-theme-energique",
  };

  return themeClasses[themePreset] ?? themeClasses.helene;
}

const FOOTER_STYLES: ReadonlyArray<PublicSettings["footer"]["style"]> = ["light", "theme", "dark", "transparent", "custom"];

/**
 * Couleur choisie par l'admin : le texte passe en fonce ou en clair selon le contraste.
 * Retourne undefined si le style n'est pas "custom" ou si la couleur est invalide.
 */
function getCustomFooterStyle(footer: PublicSettings["footer"]): CSSProperties | undefined {
  if (footer.style !== "custom" || !hexToRgb(footer.backgroundColor ?? "")) return undefined;

  const isDarkText = prefersDarkText(footer.backgroundColor);
  return {
    "--footer-custom-bg": footer.backgroundColor,
    "--footer-text": isDarkText ? "#1c1917" : "#ffffff",
    "--footer-text-muted": isDarkText ? "#44403c" : "#e7e5e4",
    "--footer-border": isDarkText ? "rgb(28 25 23 / 0.18)" : "rgb(255 255 255 / 0.28)",
    "--footer-link-hover": isDarkText ? "#000000" : "#ffffff",
  } as CSSProperties;
}

interface FooterProps {
  initialSettings?: PublicSettings;
}

export function Footer({ initialSettings }: FooterProps) {
  const [settings, setSettings] = useState<PublicSettings>(initialSettings ?? FALLBACK_SETTINGS);

  useEffect(() => {
    let cancelled = false;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

    async function refreshSettings() {
      try {
        const response = await fetch(`${baseUrl}/api/settings`, { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as PublicSettings;
        if (!cancelled && data?.general?.siteName) {
          setSettings(data);
        }
      } catch {
        // Keep fallback settings
      }
    }

    void refreshSettings();
    return () => {
      cancelled = true;
    };
  }, []);

  const quickLinks = useMemo(() => {
    if (settings.footer.quickLinks.length > 0) return settings.footer.quickLinks;
    return FALLBACK_SETTINGS.footer.quickLinks;
  }, [settings.footer.quickLinks]);

  const locations = settings.contact.locations.length > 0
    ? settings.contact.locations
    : [{ label: "", ...settings.contact.address }];
  const footerLocations = settings.footer.addressDisplay === "selected"
    ? [locations[settings.footer.selectedAddressIndex] ?? locations[0]]
    : locations;
  const telHref = settings.contact.phone.replace(/\s+/g, "");
  const footerThemeClassName = getFooterClassName(settings.appearance.themePreset);
  const customFooterStyle = getCustomFooterStyle(settings.footer);
  // Couleur perso invalide ou absente : on retombe sur le style clair.
  const requestedStyle = FOOTER_STYLES.includes(settings.footer.style) ? settings.footer.style : "light";
  const footerStyle = requestedStyle === "custom" && !customFooterStyle ? "light" : requestedStyle;

  const mutedStyle: CSSProperties = { color: "var(--footer-text-muted)" };
  const columnTitleClass = "block-caps mb-4";
  const columnListClass = "space-y-2 text-sm leading-[1.5]";
  const quickLinkClass = "footer-link block-caps font-normal";

  return (
    <footer
      className={`site-footer ${footerThemeClassName} footer-style-${footerStyle} relative overflow-hidden pt-12 pb-28 md:pt-14 md:pb-10`}
      style={customFooterStyle}
    >
      <div className="footer-pattern" aria-hidden="true" />
      <div className="site-container relative z-10">
        <div
          className="grid gap-x-8 gap-y-10 border-b pb-8 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]"
          style={{ borderColor: "var(--footer-border)" }}
        >
          {/* Nom + description + réseaux sociaux */}
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-heading)] text-2xl leading-[1.2] font-medium">{settings.general.siteName}</p>
            <p className="mt-1.5 max-w-sm text-[13px] leading-[1.5] break-words" style={mutedStyle}>
              {settings.footer.customDescription || settings.general.defaultMetaDescription}
            </p>
            {(settings.footer.showSocialLinks ?? true) && (
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
                {[
                  { label: "Instagram", url: settings.social.instagram },
                  { label: "Facebook", url: settings.social.facebook },
                  { label: "LinkedIn", url: settings.social.linkedin },
                ].map((network) =>
                  network.url ? (
                    <a key={network.label} href={network.url} target="_blank" rel="noreferrer" className={quickLinkClass} style={mutedStyle}>
                      {network.label}
                    </a>
                  ) : null,
                )}
              </div>
            )}
          </div>

          <nav className="min-w-0" aria-label="Navigation du pied de page">
            <ul className="space-y-3.5">
              {quickLinks.map((link) => (
                <li key={`${link.label}-${link.url}`}>
                  {isInternalUrl(link.url) ? (
                    <TransitionLink href={link.url} className={quickLinkClass}>
                      {link.label}
                    </TransitionLink>
                  ) : (
                    <a href={link.url} className={quickLinkClass} target="_blank" rel="noreferrer">
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {(settings.footer.showContactInfo ?? true) && (
            <div className="min-w-0">
              <h3 className={columnTitleClass}>Contact</h3>
              <ul className={columnListClass} style={mutedStyle}>
                {settings.footer.addressDisplay === "summary" ? (
                  <li>{settings.footer.addressSummary || "Plusieurs lieux de massage"}</li>
                ) : footerLocations.map((location, index) => (
                  <li key={`${location.street}-${index}`} className="break-words">
                    {location.label ? <span className="block font-semibold">{location.label}</span> : null}
                    <span className="block">{location.street}</span>
                    <span className="block">{[location.postalCode, location.city].filter(Boolean).join(" ")}</span>
                  </li>
                ))}
                <li className="pt-1">
                  <a href={`tel:${telHref}`} className="footer-link">
                    {settings.contact.phone}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${settings.contact.email}`} className="footer-link break-all">
                    {settings.contact.email}
                  </a>
                </li>
              </ul>
            </div>
          )}

          {(settings.footer.showHours ?? false) && settings.hours.schedule.length > 0 && (
            <div className="min-w-0">
              <h3 className={columnTitleClass}>Horaires</h3>
              <ul className={columnListClass} style={mutedStyle}>
                {settings.hours.schedule.map((slot, index) => (
                  <li key={index}>
                    <span className="font-semibold">{slot.days}</span> : {slot.hours}
                  </li>
                ))}
                {settings.hours.closedMessage && <li className="pt-1 italic">{settings.hours.closedMessage}</li>}
              </ul>
            </div>
          )}
        </div>

        <div
          className="flex flex-col justify-between gap-3 pt-6 text-xs leading-[1.5] md:flex-row md:items-center"
          style={mutedStyle}
        >
          <p className="max-w-full break-words">{settings.footer.copyrightText || FALLBACK_SETTINGS.footer.copyrightText}</p>
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-6">
            {(settings.footer.showMentionsLegales ?? true) && (
              <TransitionLink href="/mentions-legales" className="footer-link">
                {settings.footer.mentionsLegalesText || "Mentions legales"}
              </TransitionLink>
            )}
            <p>
              Site créé par{" "}
              <a
                href="https://varascundo.com/"
                target="_blank"
                rel="noopener"
                className="footer-link underline underline-offset-2"
                aria-label="Facundo Varas (ouvre un nouvel onglet)"
              >
                Facundo Varas
              </a>
            </p>
          </div>
        </div>
      </div>

      <div className="footer-glow" aria-hidden="true" />
    </footer>
  );
}
