import type { PageSection } from "@/lib/api-admin";
import { getRichTextColor, hasRichText, parseRichText, RICH_TEXT_COLORS, type RichTextNode } from "@/lib/richText";
import { formatPrice, parsePrice } from "@/lib/servicePrice";

type Content = Record<string, unknown>;
type RuleStyles = Record<string, string>;

// Mêmes ruptures que les sections React : xl (1280), lg (1024) et md (768), écrites « du grand vers le petit ».
const FROM_LAPTOP = "(max-width: 1279px)";
const FROM_TABLET = "(max-width: 1023px)";
const FROM_MOBILE = "(max-width: 767px)";

const HEADING_FONT = "var(--font-heading)";
const BODY_FONT = "var(--font-body)";
const CAPS_FONT = "var(--font-caps)";
const GUTTER = "var(--gutter)";
/** Largeur utile de `.site-container` (1440px, marges comprises) une fois les marges portées par la bande. */
const CONTAINER_WIDTH = "calc(1440px - 2 * var(--gutter))";
const ONE_COLUMN = "minmax(0, 1fr)";
const GOLD_LINE = "1px solid var(--primary-start)";

/** Bande pleine largeur : marges latérales communes et hauteur propre à la section. */
function band(top: string, bottom = top): RuleStyles {
  return { "padding-top": top, "padding-bottom": bottom, "padding-left": GUTTER, "padding-right": GUTTER };
}

function bandHeight(top: string, bottom = top): RuleStyles {
  return { "padding-top": top, "padding-bottom": bottom };
}

function columns(count: number): string {
  return count === 1 ? ONE_COLUMN : `repeat(${count}, minmax(0, 1fr))`;
}

const container: RuleStyles = { width: "100%", "max-width": CONTAINER_WIDTH, "margin-left": "auto", "margin-right": "auto" };
const fill: RuleStyles = { position: "absolute", top: "0", right: "0", bottom: "0", left: "0" };

const blockTitle: RuleStyles = {
  "font-family": HEADING_FONT,
  "font-size": "clamp(2.375rem, 3.4vw, 2.875rem)",
  "font-weight": "var(--heading-weight)",
  "line-height": "1.2",
  "letter-spacing": "var(--tracking-title)",
  color: "var(--text-primary)",
  margin: "0",
};
const blockLead: RuleStyles = {
  "font-family": HEADING_FONT,
  "font-size": "clamp(1.375rem, 2vw, 1.6875rem)",
  "font-weight": "var(--heading-weight)",
  "line-height": "1.2",
  color: "var(--text-primary)",
  margin: "0",
};
const blockBody: RuleStyles = {
  "font-family": BODY_FONT,
  "font-size": "clamp(0.9375rem, 1.2vw, 1rem)",
  "font-weight": "var(--body-weight)",
  "line-height": "1.75",
  "letter-spacing": "var(--tracking-text)",
  color: "var(--text-secondary)",
  margin: "0",
};
const cardTitle: RuleStyles = {
  "font-family": HEADING_FONT,
  "font-size": "clamp(1.5rem, 2.2vw, 1.875rem)",
  "font-weight": "400",
  "line-height": "1.2",
  "letter-spacing": "var(--tracking-title)",
  color: "var(--text-primary)",
  margin: "0",
};
const blockQuote: RuleStyles = {
  "font-family": HEADING_FONT,
  "font-size": "clamp(1.25rem, 2vw, 1.5rem)",
  "font-weight": "var(--heading-weight)",
  "font-style": "italic",
  "line-height": "1.4",
  "letter-spacing": "var(--tracking-text)",
  color: "var(--text-primary)",
  margin: "0",
};
const eyebrow: RuleStyles = {
  "font-family": CAPS_FONT,
  color: "var(--accent-text)",
  "font-size": "0.75rem",
  "font-weight": "500",
  "line-height": "1.2",
  "letter-spacing": "var(--tracking-eyebrow)",
  "text-transform": "uppercase",
  margin: "0",
};
const blockCaps: RuleStyles = {
  "font-family": CAPS_FONT,
  "font-size": "0.75rem",
  "font-weight": "500",
  "line-height": "1.2",
  "letter-spacing": "2px",
  "text-transform": "uppercase",
  margin: "0",
};
const heroCaps: RuleStyles = {
  "font-family": CAPS_FONT,
  "font-size": "clamp(0.6875rem, 1vw, 0.8125rem)",
  "font-weight": "400",
  "line-height": "1.6",
  "letter-spacing": "3.4px",
  "text-transform": "uppercase",
  color: "inherit",
  opacity: "0.9",
};
const coverImage: RuleStyles = { display: "block", width: "100%", height: "100%", "object-fit": "cover" };
const plainList: RuleStyles = { display: "flex", "flex-direction": "column", margin: "0", padding: "0", "list-style": "none" };
const roundBadge: RuleStyles = { display: "flex", "flex-shrink": "0", "align-items": "center", "justify-content": "center", "border-radius": "9999px" };

/** Mirrors the look of the React sections, as GrapesJS CSS so that the editor can change it. */
export const SECTION_RULES: Record<string, RuleStyles> = {
  ".hm-s-title": blockTitle,
  ".hm-s-lead": blockLead,
  ".hm-s-body": blockBody,
  ".hm-s-card-title": cardTitle,
  ".hm-s-quote": blockQuote,
  ".hm-s-eyebrow": eyebrow,
  ".hm-s-caps": blockCaps,
  ".hm-s-line": { display: "block", width: "40px", height: "1px", "background-color": "var(--primary-start)" },
  ".hm-s-line--center": { "margin-left": "auto", "margin-right": "auto" },

  ".hm-band--base": { "background-color": "var(--background)" },
  ".hm-band--soft": { "background-color": "var(--band)" },
  ".hm-band--card": { "background-color": "var(--card-bg)" },
  ".hm-band--strong": { "background-color": "var(--band-strong)", color: "var(--on-band-strong)" },
  ".hm-wrap": container,

  ".hm-btn": { display: "inline-flex", "align-items": "center", "justify-content": "center", "min-height": "48px", padding: "0 34px", border: "1px solid transparent", "border-radius": "var(--btn-radius)", "font-family": CAPS_FONT, "font-size": "0.75rem", "font-weight": "500", "line-height": "1.2", "letter-spacing": "2px", "text-align": "center", "text-transform": "uppercase", "text-decoration": "none", cursor: "pointer" },
  ".hm-btn--sm": { "min-height": "44px", padding: "0 30px" },
  ".hm-btn--gold": { "background-color": "var(--btn-bg)", "border-color": "var(--btn-border)", color: "var(--btn-text)" },
  ".hm-btn--gold:hover": { filter: "brightness(0.93)" },
  ".hm-btn--gold-line": { "border-color": "var(--primary-start)", color: "var(--accent-text)" },
  ".hm-btn--gold-line:hover": { "background-color": "var(--btn-bg)", color: "var(--btn-text)" },
  ".hm-btn--sage-line": { "border-color": "var(--band-strong)", color: "var(--text-primary)" },
  ".hm-btn--sage-line:hover": { "background-color": "var(--band-strong)", color: "var(--on-band-strong)" },

  ".hm-banner": { position: "relative", display: "flex", "flex-direction": "column", "justify-content": "center", width: "100%", "min-height": "720px", "padding-left": GUTTER, "padding-right": GUTTER, overflow: "hidden", "background-color": "var(--band-strong)", "letter-spacing": "var(--tracking-banner)" },
  ".hm-banner--plain": { "background-color": "transparent" },
  ".hm-banner-shade": { ...fill, "background-image": "linear-gradient(90deg, rgba(var(--photo-shade), 0.88) 0%, rgba(var(--photo-shade), 0.55) 50%, rgba(var(--photo-shade), 0.1) 100%)" },
  ".hm-banner-inner": { ...container, position: "relative", "z-index": "1", "padding-top": "72px", "padding-bottom": "72px", color: "var(--on-photo)" },
  ".hm-banner-inner--plain": { color: "var(--text-primary)" },
  ".hm-banner-slide": { color: "var(--primary-start)" },
  ".hm-banner-slide--plain": { color: "var(--accent-text)" },
  ".hm-banner-title": { "font-family": HEADING_FONT, "font-size": "clamp(3.25rem, 6.4vw, 5.5rem)", "font-weight": "var(--heading-weight)", "line-height": "1.15", "letter-spacing": "var(--tracking-banner)", margin: "14px 0 0", color: "inherit" },
  ".hm-banner-line": { width: "64px", "margin-top": "18px" },
  ".hm-banner-subtitle": { ...heroCaps, margin: "27px 0 0" },
  ".hm-banner-text": { "max-width": "540px", margin: "22px 0 0", "font-size": "19px", "line-height": "1.75", opacity: "0.92", color: "inherit" },
  ".hm-banner-button": { "min-width": "220px", "margin-top": "36px" },

  ".hm-compact": { position: "relative", display: "flex", "align-items": "center", "justify-content": "center", width: "100%", "min-height": "440px", overflow: "hidden", "background-color": "var(--band-strong)", "letter-spacing": "var(--tracking-banner)", "text-align": "center" },
  ".hm-compact--small": { "min-height": "300px" },
  ".hm-compact--plain": { "background-color": "transparent" },
  ".hm-compact-shade": { ...fill, "background-color": "rgb(var(--photo-shade))" },
  ".hm-compact-inner": { position: "relative", "z-index": "1", padding: "48px 24px", color: "var(--on-photo)" },
  ".hm-compact-inner--plain": { color: "var(--text-primary)" },
  ".hm-compact-title": { "font-family": HEADING_FONT, "font-size": "clamp(2.25rem, 5vw, 4rem)", "font-weight": "var(--heading-weight)", "line-height": "1.2", "letter-spacing": "clamp(3px, 0.45vw, 6px)", "text-transform": "uppercase", margin: "0", color: "inherit" },
  ".hm-compact-text": { ...heroCaps, margin: "20px 0 0" },

  ".hm-duo-band": band("96px"),
  ".hm-duo-band--presentation": bandHeight("110px"),
  ".hm-duo-band--approche": { overflow: "hidden" },
  ".hm-duo": { display: "grid", "grid-template-columns": columns(2), "align-items": "start" },
  ".hm-duo--presentation": { "grid-template-columns": "minmax(0, 1fr) minmax(0, 480px)", gap: "100px" },
  ".hm-duo--approche": { "grid-template-columns": "minmax(0, 4fr) minmax(0, 5fr)", gap: "100px" },
  ".hm-duo-text": { "min-width": "0" },
  ".hm-duo-text--presentation": { "padding-top": "28px" },
  ".hm-duo-title": { "margin-top": "20px" },
  ".hm-duo-paragraphs": { display: "flex", "flex-direction": "column", gap: "18px", "margin-top": "24px" },
  ".hm-points": { "margin-top": "24px" },
  ".hm-note": { "margin-top": "32px", padding: "28px 32px", "border-left": "2px solid var(--primary-start)", "background-color": "var(--card-bg)" },
  ".hm-note-title": { "margin-bottom": "20px" },
  ".hm-note-list": { ...plainList, gap: "12px" },
  ".hm-dot-item": { position: "relative", "padding-left": "24px" },
  ".hm-dot": { position: "absolute", top: "0.65em", left: "0", width: "6px", height: "6px", "border-radius": "50%", "background-color": "var(--band-strong)" },
  ".hm-portrait": { position: "relative", width: "100%", "max-width": "480px", "min-width": "0", margin: "0 auto", "aspect-ratio": "4 / 5" },
  ".hm-portrait--approche": { "max-width": "none", width: "auto", height: "600px", margin: "0 24px 24px 0", "aspect-ratio": "auto" },
  ".hm-portrait--collage": { margin: "0" },
  ".hm-portrait-rule": { position: "absolute", top: "24px", right: "-24px", bottom: "-24px", left: "24px", border: "1px solid color-mix(in srgb, var(--primary-start) 80%, transparent)" },
  ".hm-portrait-rule--collage": { display: "none" },
  ".hm-portrait-photo": { position: "relative", width: "100%", height: "100%", overflow: "hidden", "border-radius": "2px", "background-color": "var(--band)" },
  ".hm-cover": coverImage,
  ".hm-collage": { position: "relative", display: "grid", "grid-template-columns": columns(2), "grid-template-rows": columns(2), gap: "12px", height: "100%" },
  ".hm-collage-img": { ...coverImage, "min-height": "0", "border-radius": "var(--card-radius)" },

  ".hm-offers": { ...band("90px"), "text-align": "center" },
  ".hm-centered": { "max-width": "48rem", margin: "0 auto" },
  ".hm-centered-text": { "margin-top": "64px", "font-style": "italic" },
  ".hm-centered-line": { "margin-top": "14px" },
  ".hm-offer-grid": { display: "grid", "grid-template-columns": columns(3), gap: "40px 48px", "max-width": "72rem", margin: "32px auto 0" },
  ".hm-offer-grid--2": { "grid-template-columns": columns(2), "max-width": "48rem" },
  ".hm-offer-grid--1": { "grid-template-columns": ONE_COLUMN, "max-width": "36rem" },
  ".hm-offer": { display: "flex", "flex-direction": "column", "align-items": "center", height: "100%", "text-align": "center" },
  ".hm-offer-line": { "margin-top": "12px", "margin-bottom": "12px" },
  ".hm-offer-text": { "flex-grow": "1" },
  ".hm-offer-prices": { ...plainList, gap: "6px", "margin-top": "12px" },
  ".hm-offer-price": { "font-family": CAPS_FONT, "font-size": "15px", "line-height": "1.5", color: "var(--accent-text)" },
  ".hm-offer-button": { "margin-top": "24px" },

  ".hm-cta": { ...band("104px"), "text-align": "center" },
  ".hm-cta-inner": container,
  ".hm-cta-title": { ...blockTitle, "max-width": "900px", margin: "0 auto", color: "var(--on-band-strong)" },
  ".hm-cta-text": { ...blockBody, "max-width": "640px", margin: "18px auto 0", color: "var(--band-strong-muted)" },
  ".hm-cta-button": { "margin-top": "32px" },

  ".hm-prose": band("80px"),
  ".hm-prose-narrow": { "max-width": "800px", "text-align": "center" },
  ".hm-prose-columns": { display: "grid", "grid-template-columns": columns(2), gap: "80px", "align-items": "center" },
  ".hm-prose-body": { "min-width": "0" },
  ".hm-prose-line": { "margin-top": "16px" },
  ".hm-prose-text": { display: "flex", "flex-direction": "column", gap: "16px", "margin-top": "16px" },
  ".hm-landscape": { "aspect-ratio": "4 / 3", "min-width": "0", overflow: "hidden", "border-radius": "var(--card-radius)" },
  ".hm-figure": { margin: "0" },
  ".hm-wide-image": { "max-width": "960px", margin: "0 auto", "aspect-ratio": "16 / 9", overflow: "hidden", "border-radius": "var(--card-radius)" },
  ".hm-caption": { "max-width": "960px", margin: "16px auto 0", "font-size": "0.875rem", "text-align": "center" },

  ".hm-quote-band": { ...band("70px"), "text-align": "center" },
  ".hm-quote-block": { "max-width": "900px", margin: "0 auto" },
  ".hm-quote-author": { "margin-top": "16px" },

  ".hm-spacer-xs": { height: "1.5rem" },
  ".hm-spacer-sm": { height: "2.5rem" },
  ".hm-spacer-md": { height: "4rem" },
  ".hm-spacer-lg": { height: "7rem" },
  ".hm-spacer-xl": { height: "10rem" },

  ".hm-company": { overflow: "hidden" },
  ".hm-company-intro": band("96px", "56px"),
  ".hm-company-head": { "text-align": "center" },
  ".hm-company-line": { "margin-top": "20px" },
  ".hm-company-text": { "max-width": "800px", margin: "24px auto 0" },
  ".hm-fact-list": { display: "flex", "flex-wrap": "wrap", "justify-content": "center", "row-gap": "32px", "margin-top": "56px" },
  ".hm-fact": { display: "flex", "flex-direction": "column", "align-items": "center", gap: "20px", width: "270px", padding: "0 12px", "text-align": "center" },
  ".hm-fact-icon": { ...roundBadge, width: "72px", height: "72px", border: GOLD_LINE, "font-family": HEADING_FONT, "font-size": "1.625rem", "line-height": "1", color: "var(--accent-text)" },
  ".hm-fact-label": { color: "var(--text-primary)" },
  ".hm-company-benefits": band("96px"),
  ".hm-company-grid": { display: "grid", "grid-template-columns": columns(2), "row-gap": "40px", "max-width": "1000px", margin: "0 auto" },
  ".hm-company-card": { "min-width": "0", padding: "0 40px", "text-align": "center" },
  ".hm-company-card--divided": { "border-left": "1px solid var(--card-border)" },
  ".hm-company-rule": { "margin-top": "16px" },
  ".hm-check-list": { ...plainList, gap: "16px", "margin-top": "24px", "line-height": "1.4" },
  ".hm-company-quote-band": band("96px"),
  ".hm-company-quote": { "max-width": "800px", margin: "24px auto 0", "text-align": "center" },

  ".hm-services": band("96px"),
  ".hm-services-inner": container,
  ".hm-services-title": { "max-width": "720px", "margin-top": "14px" },
  ".hm-services-grid": { display: "grid", "grid-template-columns": columns(3), gap: "24px", "margin-top": "56px" },
  ".hm-services-grid--2": { "grid-template-columns": columns(2), "max-width": "48rem", "margin-left": "auto", "margin-right": "auto" },
  ".hm-services-grid--1": { "grid-template-columns": ONE_COLUMN, "max-width": "28rem", "margin-left": "auto", "margin-right": "auto" },
  ".hm-service": { position: "relative", display: "flex", "flex-direction": "column", "justify-content": "space-between", height: "500px", padding: "28px 32px 32px", overflow: "hidden", "border-radius": "var(--card-radius)", "background-color": "var(--band-strong)", color: "var(--on-photo)", "text-decoration": "none" },
  ".hm-service-photo": { position: "absolute", top: "0", left: "0" },
  ".hm-service-shade": { ...fill, "background-image": "linear-gradient(180deg, rgba(var(--photo-shade), 0.05) 0%, rgba(var(--photo-shade), 0.15) 40%, rgba(var(--photo-shade), 0.88) 100%)" },
  ".hm-service-number": { position: "relative", "font-family": HEADING_FONT, "font-size": "1.5rem", "font-weight": "300", "line-height": "1.15", color: "color-mix(in srgb, var(--on-photo) 80%, transparent)" },
  ".hm-service-body": { position: "relative" },
  ".hm-service-category": { color: "var(--primary-start)" },
  ".hm-service-title": { margin: "8px 0 0", "font-family": HEADING_FONT, "font-size": "2.125rem", "font-weight": "300", "line-height": "1.15", color: "inherit" },
  ".hm-service-text": { margin: "8px 0 0", "font-size": "0.9375rem", "line-height": "1.6", color: "var(--on-photo-muted)", display: "-webkit-box", "-webkit-line-clamp": "2", "-webkit-box-orient": "vertical", overflow: "hidden" },
  ".hm-service-meta": { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "16px", "margin-top": "8px" },
  ".hm-service-price": { "font-size": "0.9375rem", color: "var(--on-photo-muted)" },
  ".hm-service-arrow": { ...roundBadge, width: "44px", height: "44px", border: "1px solid color-mix(in srgb, var(--on-photo) 60%, transparent)", "font-family": CAPS_FONT, "font-size": "1rem", "font-weight": "500" },

  ".hm-reviews": { ...band("96px"), "text-align": "center" },
  ".hm-reviews-inner": container,
  ".hm-reviews-title": { "max-width": "820px", margin: "14px auto 0" },
  ".hm-reviews-text": { "max-width": "640px", margin: "16px auto 0" },
  ".hm-reviews-score": { display: "flex", "flex-wrap": "wrap", "align-items": "center", "justify-content": "center", gap: "8px 12px", margin: "16px 0 0", "font-family": CAPS_FONT, "font-size": "0.8125rem", "font-weight": "500", "line-height": "1.2", "letter-spacing": "2px", "text-transform": "uppercase", color: "var(--accent-text)" },
  ".hm-stars": { "font-family": CAPS_FONT, "font-size": "0.875rem", "font-weight": "500", "line-height": "1", "letter-spacing": "4px", color: "var(--accent-text)" },
  ".hm-reviews-grid": { display: "grid", "grid-template-columns": columns(3), gap: "30px", "margin-top": "48px", "text-align": "left" },
  ".hm-review": { display: "flex", "flex-direction": "column", padding: "36px 32px 32px", "border-radius": "var(--card-radius)", "background-color": "var(--card-bg)" },
  ".hm-review-text": { "flex-grow": "1", "margin-top": "16px", "font-size": "1.3125rem" },
  ".hm-review-footer": { "margin-top": "20px" },
  ".hm-review-name": { "letter-spacing": "3px", color: "var(--text-primary)" },
  ".hm-review-date": { "margin-top": "4px", "font-size": "0.8125rem", "line-height": "1.4" },
  ".hm-reviews-button": { "margin-top": "56px" },

  ".hm-frame-pt-sm": { "padding-top": "1.5rem" },
  ".hm-frame-pt-md": { "padding-top": "3rem" },
  ".hm-frame-pt-lg": { "padding-top": "5rem" },
  ".hm-frame-pb-sm": { "padding-bottom": "1.5rem" },
  ".hm-frame-pb-md": { "padding-bottom": "3rem" },
  ".hm-frame-pb-lg": { "padding-bottom": "5rem" },
  ".hm-frame-wide": { "max-width": "80rem", margin: "0 auto", "padding-left": "1.5rem", "padding-right": "1.5rem" },
  ".hm-frame-normal": { "max-width": "64rem", margin: "0 auto", "padding-left": "1.5rem", "padding-right": "1.5rem" },
  ".hm-frame-narrow": { "max-width": "48rem", margin: "0 auto", "padding-left": "1.5rem", "padding-right": "1.5rem" },
  ".hm-frame-r-md": { "border-radius": "var(--card-radius)" },
  ".hm-frame-r-lg": { "border-radius": "var(--card-radius)" },
  ".hm-frame-surface": { overflow: "hidden", padding: "2rem", "background-color": "var(--card-bg)", border: "1px solid var(--card-border)" },
  ".hm-frame-accent": { overflow: "hidden", padding: "2rem", "background-color": "color-mix(in srgb, var(--primary-start) 18%, var(--background))" },
  ".hm-frame-soft": { overflow: "hidden", padding: "2rem", "background-color": "var(--band)" },

  ...Object.fromEntries(RICH_TEXT_COLORS.map(({ id, css }) => [`.hm-color-${id}`, { color: css }])),
};

export const SECTION_MEDIA_RULES: Record<string, Record<string, RuleStyles>> = {
  [FROM_LAPTOP]: {
    ".hm-duo--approche": { gap: "72px" },
    ".hm-portrait--approche": { height: "500px" },
    ".hm-offer-grid": { "grid-template-columns": columns(2) },
    ".hm-offer-grid--1": { "grid-template-columns": ONE_COLUMN },
  },
  [FROM_TABLET]: {
    ".hm-duo--presentation": { "grid-template-columns": "3fr 2fr", gap: "64px" },
    ".hm-duo--approche": { "grid-template-columns": ONE_COLUMN },
    // Bloc empilé : une seule photo, encadrée du filet doré.
    ".hm-portrait--approche": { height: "420px" },
    ".hm-portrait--collage": { margin: "0 24px 24px 0" },
    ".hm-portrait-rule--collage": { display: "block" },
    ".hm-collage": { display: "block", overflow: "hidden", "border-radius": "2px" },
    ".hm-collage-img": { "border-radius": "0" },
    ".hm-collage-img:not(:first-child)": { display: "none" },
    ".hm-prose-columns": { gap: "32px" },
    ".hm-fact": { width: "50%" },
  },
  [FROM_MOBILE]: {
    ".hm-banner": { "min-height": "700px", "justify-content": "flex-end" },
    ".hm-banner-shade": { "background-image": "linear-gradient(180deg, rgba(var(--photo-shade), 0.2) 0%, rgba(var(--photo-shade), 0.6) 40%, rgba(var(--photo-shade), 0.92) 100%)" },
    ".hm-banner-inner": { "padding-top": "96px", "padding-bottom": "50px" },
    ".hm-banner-title": { "margin-top": "10px" },
    ".hm-banner-line": { width: "48px", "margin-top": "16px" },
    ".hm-banner-subtitle": { "max-width": "260px", "margin-top": "20px" },
    ".hm-banner-text": { "margin-top": "18px", "font-size": "16px" },
    ".hm-banner-button": { display: "flex", "min-width": "0", "margin-top": "28px" },
    ".hm-compact": { "min-height": "360px" },
    ".hm-compact--small": { "min-height": "240px" },
    ".hm-duo-band": bandHeight("56px"),
    ".hm-duo-band--presentation": bandHeight("56px"),
    ".hm-duo--presentation": { "grid-template-columns": ONE_COLUMN },
    ".hm-duo--approche": { gap: "48px" },
    ".hm-duo-text--presentation": { "padding-top": "0" },
    ".hm-note": { padding: "22px" },
    ".hm-portrait": { width: "calc(100% - 14px)" },
    ".hm-portrait--approche": { width: "auto", margin: "0 14px 14px 0" },
    ".hm-portrait-rule": { top: "14px", right: "-14px", bottom: "-14px", left: "14px" },
    ".hm-offers": bandHeight("64px"),
    ".hm-centered-text": { "margin-top": "40px" },
    ".hm-offer-grid": { "grid-template-columns": ONE_COLUMN },
    ".hm-cta": bandHeight("64px"),
    ".hm-cta-button": { display: "flex" },
    ".hm-prose": bandHeight("56px"),
    ".hm-prose-columns": { "grid-template-columns": ONE_COLUMN },
    ".hm-quote-band": bandHeight("48px"),
    ".hm-spacer-xs": { height: "1rem" },
    ".hm-spacer-sm": { height: "2rem" },
    ".hm-spacer-md": { height: "3rem" },
    ".hm-spacer-lg": { height: "5rem" },
    ".hm-spacer-xl": { height: "7rem" },
    ".hm-company-intro": bandHeight("56px", "48px"),
    ".hm-fact-list": { "margin-top": "40px" },
    ".hm-company-benefits": bandHeight("56px"),
    ".hm-company-grid": { "grid-template-columns": ONE_COLUMN },
    ".hm-company-card": { padding: "0" },
    ".hm-company-card--divided": { "border-left": "0" },
    ".hm-company-quote-band": bandHeight("56px"),
    ".hm-services": bandHeight("56px"),
    ".hm-services-grid": { "grid-template-columns": ONE_COLUMN, gap: "16px", "margin-top": "32px" },
    ".hm-service": { height: "420px", padding: "24px 24px 26px" },
    ".hm-service-title": { "font-size": "1.875rem" },
    ".hm-reviews": bandHeight("64px"),
    ".hm-reviews-grid": { "grid-template-columns": ONE_COLUMN, gap: "16px", "margin-top": "32px" },
    ".hm-review": { padding: "28px 24px" },
    ".hm-reviews-button": { display: "flex", "margin-top": "36px" },
    ".hm-frame-surface": { padding: "1.5rem" },
    ".hm-frame-accent": { padding: "1.5rem" },
    ".hm-frame-soft": { padding: "1.5rem" },
    ".hm-duo-first-mobile": { order: "-1" },
  },
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function nodesToHtml(nodes: RichTextNode[]): string {
  return nodes
    .map((node) => {
      if (node.type === "text") return escapeHtml(node.text);
      if (node.type === "br") return "<br>";

      const inner = nodesToHtml(node.children);
      if (node.mark === "color") {
        return getRichTextColor(node.color) ? `<span class="hm-color-${node.color}">${inner}</span>` : inner;
      }
      return `<${node.mark}>${inner}</${node.mark}>`;
    })
    .join("");
}

function rich(value: unknown): string {
  return typeof value === "string" ? nodesToHtml(parseRichText(value)) : "";
}

function filled(value: unknown): boolean {
  return typeof value === "string" && hasRichText(value);
}

function tag(name: string, classes: string, value: unknown): string {
  return filled(value) ? `<${name} class="${classes}">${rich(value)}</${name}>` : "";
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function richList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter(filled) : [];
}

function records(value: unknown): Content[] {
  return Array.isArray(value) ? value.filter((item): item is Content => typeof item === "object" && item !== null) : [];
}

function image(path: string, classes = "hm-cover", alt = ""): string {
  return `<img class="${classes}" src="${escapeHtml(path)}" alt="${escapeHtml(alt)}">`;
}

/** External links open as they did, but only the schemes the public site accepts are kept. */
function link(classes: string, href: string, label: string, newTab = false): string {
  const safeHref = /^(https?:|mailto:|tel:|\/|#)/i.test(href) ? href : "/contact";
  const targetAttributes = newTab ? ` target="_blank" rel="noopener noreferrer"` : "";
  return `<a class="${classes}" href="${escapeHtml(safeHref)}"${targetAttributes}>${label}</a>`;
}

function clampedNumber(value: unknown, fallback: number, max: number): number {
  const parsed = Number.parseInt(String(value ?? fallback), 10);
  return Number.isFinite(parsed) ? Math.max(0, Math.min(max, parsed)) : fallback;
}

function cssColor(value: string): string {
  return /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]+)$/i.test(value.trim()) ? value.trim() : "";
}


function styleAttribute(declarations: string): string {
  return declarations ? ` style="${escapeHtml(declarations)}"` : "";
}

/** Photo or custom gradient of a banner; without either, the class keeps the theme band colour. */
function backgroundStyle(content: Content, imagePath: string, position = "center"): string {
  if (imagePath) {
    return `background:url(${imagePath}) ${position}/cover no-repeat`;
  }

  const start = cssColor(text(content.gradientStart));
  const end = cssColor(text(content.gradientEnd));
  return start || end ? `background:linear-gradient(135deg, ${start || "var(--primary-start)"}, ${end || "var(--primary-end)"})` : "";
}

/** Dark veil over a banner photo: its gradient lives in the CSS, only its strength is per block. */
function shade(classes: string, opacity: number): string {
  return `<div class="${classes}" style="opacity:${Number(opacity.toFixed(2))}"></div>`;
}

function button(classes: string, href: string, label: string, newTab = false): string {
  return link(`hm-btn ${classes}`, href, escapeHtml(label), newTab);
}

function heroHome(content: Content): string {
  const slides = records(content.slides);
  const imagedSlides = slides.filter((slide) => text(slide.image));
  const backgroundType = text(content.backgroundType) || "image";

  // Plusieurs images : le diaporama reste un composant du site, qui les fait défiler.
  if (backgroundType === "image" && imagedSlides.length > 1) {
    return `<section data-dynamic="hero-slider" data-slides="${escapeHtml(JSON.stringify(slides))}"></section>`;
  }

  const slide = imagedSlides[0] ?? slides[0] ?? {};
  const isTransparent = backgroundType === "transparent";
  const opacity = clampedNumber(content.overlayOpacity, 45, 90) / 100;
  const hasImage = backgroundType === "image" && imagedSlides.length > 0;
  const sectionStyle = isTransparent ? "" : styleAttribute(backgroundStyle(content, hasImage ? text(slide.image) : "", "center 30%"));
  const veil = isTransparent ? "" : shade("hm-banner-shade", Math.min(1, (hasImage ? opacity : opacity * 0.35) * 2.2));

  // Sans couleur choisie, le texte suit le thème : clair sur la photo, couleur du texte sur fond transparent.
  const configuredColor = cssColor(text(content.textColor));
  const isLightColor = ["#ffffff", "#fff", "#f5f5f4"].includes(configuredColor.toLowerCase());
  const innerStyle = configuredColor && !isLightColor ? styleAttribute(`color:${configuredColor}`) : "";
  const plain = (name: string) => (isTransparent ? ` ${name}--plain` : "");
  const siteTitle = content.siteTitle ?? "Les Massages d'Helene";
  const label = text(content.buttonText);

  return `<section class="hm-banner${plain("hm-banner")}"${sectionStyle}>${veil}<div class="hm-banner-inner${plain("hm-banner-inner")}"${innerStyle}>${tag("p", `hm-s-eyebrow hm-banner-slide${plain("hm-banner-slide")}`, slide.title)}${tag("h1", "hm-banner-title", siteTitle)}<span class="hm-s-line hm-banner-line"></span>${tag("p", "hm-banner-subtitle", content.siteSubtitle)}${tag("p", "hm-banner-text", slide.subtitle)}${label ? button("hm-btn--gold hm-banner-button", text(content.buttonLink) || "/contact", label) : ""}</div></section>`;
}

function heroBanner(content: Content, compact: boolean): string {
  const backgroundType = text(content.backgroundType) || "image";
  const isTransparent = backgroundType === "transparent";
  const imagePath = backgroundType === "image" ? text(content.image) : "";
  const opacity = clampedNumber(content.overlayOpacity, compact ? 35 : 45, 90) / 100;
  const sectionStyle = isTransparent ? "" : styleAttribute(backgroundStyle(content, imagePath));
  const veil = isTransparent ? "" : shade("hm-compact-shade", imagePath ? Math.min(0.9, opacity * 1.25) : opacity * 0.35);
  const color = cssColor(text(content.textColor));
  const innerStyle = !isTransparent && color ? styleAttribute(`color:${color}`) : "";
  const sectionClass = `hm-compact${compact ? " hm-compact--small" : ""}${isTransparent ? " hm-compact--plain" : ""}`;

  return `<section class="${sectionClass}"${sectionStyle}>${veil}<div class="hm-compact-inner${isTransparent ? " hm-compact-inner--plain" : ""}"${innerStyle}>${tag("h1", "hm-compact-title", content.title)}${tag("p", "hm-compact-text", content.subtitle)}</div></section>`;
}

function mobileFirstClass(content: Content, position: "text" | "media", mediaFirstByDefault: boolean): string {
  const layout = (content._appearance as { layout?: { mobileOrder?: string } } | undefined)?.layout;
  const mediaFirst = layout?.mobileOrder === "image-first" ? true : layout?.mobileOrder === "text-first" ? false : mediaFirstByDefault;
  return mediaFirst === (position === "media") ? " hm-duo-first-mobile" : "";
}

/** Photo behind an offset gold outline, as `.portrait-frame` on the site. */
function framedPhoto(classes: string, inner: string, ruleClasses = ""): string {
  return `<div class="hm-portrait${classes}"><span class="hm-portrait-rule${ruleClasses}"></span>${inner}</div>`;
}

function presentation(content: Content): string {
  const title = content.title ?? "Presentation";
  const paragraphs = richList(content.paragraphs).map((paragraph, index) => tag("p", index === 0 ? "hm-s-lead" : "hm-s-body", paragraph)).join("");
  const quote = tag("blockquote", "hm-s-quote hm-note", content.quote);
  const picture = text(content.image) ? image(text(content.image)) : "";
  const photo = framedPhoto(mobileFirstClass(content, "media", false), `<div class="hm-portrait-photo">${picture}</div>`);

  return `<section class="hm-band--base hm-duo-band hm-duo-band--presentation"><div class="hm-wrap hm-duo hm-duo--presentation"><div class="hm-duo-text hm-duo-text--presentation${mobileFirstClass(content, "text", false)}">${tag("h2", "hm-s-title", title)}${paragraphs ? `<div class="hm-duo-paragraphs">${paragraphs}</div>` : ""}${quote}</div>${photo}</div></section>`;
}

function approche(content: Content): string {
  const sources = (Array.isArray(content.images) ? content.images : []).filter((source): source is string => typeof source === "string" && source !== "");
  const images = (sources.length > 0 ? sources : text(content.image) ? [text(content.image)] : []).slice(0, 4);
  const title = filled(content.title) ? content.title : "Approche";
  const bulletsTitle = content.bulletsTitle ?? "Ce qui guide mes mains :";
  const bullets = richList(content.bullets);
  const quote = content.quote ?? "Chaque soin est pense comme une pause pour vous recentrer et vous alleger.";
  const list = bullets.length > 0 ? `<ul class="hm-note-list hm-s-body">${bullets.map((bullet) => `<li class="hm-dot-item"><span class="hm-dot"></span><span>${rich(bullet)}</span></li>`).join("")}</ul>` : "";
  const points = filled(bulletsTitle) || list ? `<div class="hm-points">${tag("h3", `hm-s-lead${list ? " hm-note-title" : ""}`, bulletsTitle)}${list}</div>` : "";
  const mediaClasses = ` hm-portrait--approche${mobileFirstClass(content, "media", true)}`;
  // Plusieurs photos : mosaïque sur 2 colonnes, première photo seule et encadrée une fois le bloc empilé.
  const media =
    images.length > 1
      ? framedPhoto(`${mediaClasses} hm-portrait--collage`, `<div class="hm-collage">${images.map((path) => image(path, "hm-collage-img")).join("")}</div>`, " hm-portrait-rule--collage")
      : framedPhoto(mediaClasses, `<div class="hm-portrait-photo">${images.map((path) => image(path)).join("")}</div>`);

  return `<section class="hm-band--base hm-duo-band hm-duo-band--approche"><div class="hm-wrap hm-duo hm-duo--approche">${media}<div class="hm-duo-text${mobileFirstClass(content, "text", true)}"><span class="hm-s-line"></span>${tag("h2", "hm-s-title hm-duo-title", title)}${points}${tag("blockquote", "hm-s-quote hm-note", quote)}</div></div></section>`;
}

function offerPrice(raw: string): string {
  const { label, price, unit } = parsePrice(raw);
  const value = [label, typeof price === "number" ? formatPrice(price) : ""].filter(Boolean).join(" · ");

  return `<li class="hm-offer-price">${escapeHtml(value)}${unit ? ` / ${escapeHtml(unit)}` : ""}</li>`;
}

function tarifs(content: Content): string {
  const offers = records(content.offers).filter((offer) => filled(offer.title) || filled(offer.description));
  const hasBookingField = Object.prototype.hasOwnProperty.call(content, "bookingLink");
  const customLink = text(content.bookingLink).trim();
  const showButton = hasBookingField ? customLink.length > 0 : true;
  const newTab = String(content.bookingLinkNewTab ?? "false") === "true";
  const gridClass = offers.length === 1 ? " hm-offer-grid--1" : offers.length === 2 ? " hm-offer-grid--2" : "";

  const cards = offers.map((offer) => {
    const prices = (Array.isArray(offer.prices) ? offer.prices : []).filter((price): price is string => typeof price === "string" && price.trim() !== "");
    const pricesHtml = prices.length > 0 ? `<ul class="hm-offer-prices">${prices.map(offerPrice).join("")}</ul>` : "";
    const booking = showButton ? button("hm-btn--gold-line hm-btn--sm hm-offer-button", customLink || "/reservation", "Réserver ce soin", newTab) : "";

    return `<article class="hm-offer">${tag("h3", "hm-s-card-title", offer.title)}<span class="hm-s-line hm-offer-line"></span><p class="hm-s-body hm-offer-text">${rich(offer.description)}</p>${pricesHtml}${booking}</article>`;
  });

  return `<section class="hm-band--base hm-offers"><div class="hm-wrap"><div class="hm-centered">${tag("h2", "hm-s-title", content.title)}${tag("p", "hm-s-body hm-centered-text", content.subtitle)}<span class="hm-s-line hm-s-line--center hm-centered-line"></span></div><div class="hm-offer-grid${gridClass}">${cards.join("")}</div></div></section>`;
}

function contactCta(content: Content): string {
  const title = content.title ?? "Pret(e) a vous offrir une pause bien-etre ?";
  const subtitle = content.subtitle ?? "Reservez votre seance et decouvrez les bienfaits d'un massage personnalise";
  const label = text(content.buttonText ?? "Prendre rendez-vous").trim();

  return `<section class="hm-band--strong hm-cta"><div class="hm-cta-inner">${tag("h2", "hm-cta-title", title)}${tag("p", "hm-cta-text", subtitle)}${label ? button("hm-btn--gold hm-cta-button", text(content.buttonLink).trim() || "/contact", label) : ""}</div></section>`;
}

function textSection(content: Content): string {
  const paragraphs = richList(content.paragraphs).map((paragraph) => tag("p", "", paragraph).replace(' class=""', "")).join("");
  const body = paragraphs ? `<div class="hm-prose-text hm-s-body">${paragraphs}</div>` : "";
  const picture = text(content.image) ? `<div class="hm-landscape">${image(text(content.image))}</div>` : "";
  const heading = filled(content.title) ? `${tag("h2", "hm-s-title", content.title)}<span class="hm-s-line hm-prose-line${picture ? "" : " hm-s-line--center"}"></span>` : "";

  // Avec photo : photo + texte sur bande carte. Sans photo : texte centré étroit.
  return picture
    ? `<section class="hm-band--card hm-prose"><div class="hm-wrap hm-prose-columns">${picture}<div class="hm-prose-body">${heading}${body}</div></div></section>`
    : `<section class="hm-band--base hm-prose"><div class="hm-wrap hm-prose-narrow">${heading}${body}</div></section>`;
}

function imageSection(content: Content): string {
  if (!text(content.image)) return "";
  return `<section class="hm-band--base hm-prose"><div class="hm-wrap"><figure class="hm-figure"><div class="hm-wide-image">${image(text(content.image), "hm-cover", text(content.alt))}</div>${tag("figcaption", "hm-s-body hm-caption", content.caption)}</figure></div></section>`;
}

function quoteSection(content: Content): string {
  if (!filled(content.text)) return "";
  const author = filled(content.author) ? `<footer class="hm-s-eyebrow hm-quote-author">— ${rich(content.author)}</footer>` : "";
  return `<section class="hm-band--base hm-quote-band"><div class="hm-wrap"><blockquote class="hm-quote-block">${tag("p", "hm-s-quote", content.text)}${author}</blockquote></div></section>`;
}

function spacer(content: Content): string {
  const size = ["xs", "sm", "md", "lg", "xl"].includes(text(content.size)) ? text(content.size) : "md";
  return `<div class="hm-spacer-${size}"></div>`;
}

function benefitsColumn(title: unknown, items: unknown, divided: boolean): string {
  const list = richList(items).map((item) => `<li>${rich(item)}</li>`).join("");
  if (!filled(title) && !list) return "";
  return `<div class="hm-company-card${divided ? " hm-company-card--divided" : ""}">${tag("h3", "hm-s-card-title", title)}<span class="hm-s-line hm-s-line--center hm-company-rule"></span>${list ? `<ul class="hm-check-list hm-s-body">${list}</ul>` : ""}</div>`;
}

function entreprise(content: Content): string {
  const defaults = ["10-20 min", "Dans vos locaux", "Sans huile", "Chaise ergo"];
  const facts = richList(content.characteristics);
  const icons = ["◷", "⌂", "✓", "✦"];
  const factsHtml = (facts.length > 0 ? facts : defaults)
    .slice(0, 4)
    .map((fact, index) => `<div class="hm-fact"><span class="hm-fact-icon">${icons[index]}</span><span class="hm-s-caps hm-fact-label">${rich(fact)}</span></div>`)
    .join("");
  const intro = `<div class="hm-band--base hm-company-intro"><div class="hm-wrap"><div class="hm-company-head">${tag("h2", "hm-s-title", content.title)}<span class="hm-s-line hm-s-line--center hm-company-line"></span>${tag("p", "hm-s-body hm-company-text", content.subtitle)}</div><div class="hm-fact-list">${factsHtml}</div></div></div>`;
  const benefits = `<div class="hm-band--card hm-company-benefits"><div class="hm-wrap"><div class="hm-company-grid">${benefitsColumn(content.teamTitle, content.teamBenefits, false)}${benefitsColumn(content.companyTitle, content.companyBenefits, true)}</div></div></div>`;
  const quote = filled(content.quote)
    ? `<div class="hm-band--base hm-company-quote-band"><div class="hm-wrap"><span class="hm-s-line hm-s-line--center"></span>${tag("p", "hm-s-quote hm-company-quote", content.quote)}</div></div>`
    : "";

  return `<section class="hm-company">${intro}${benefits}${quote}</section>`;
}

function serviceImagePath(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null) {
    const { path, url } = value as { path?: unknown; url?: unknown };
    return text(path) || text(url);
  }
  return "";
}

function servicesPreview(content: Content): string {
  const items = records(content.items);
  // Carte photo entièrement cliquable : photo plein cadre, voile sombre en bas, texte clair.
  const cards = items.map((item, index) => {
    const imagePath = serviceImagePath(item.image);
    const price = text(item.price).trim();
    const number = `<span class="hm-service-number">${String(index + 1).padStart(2, "0")}</span>`;
    const meta = `<div class="hm-service-meta"><span class="hm-service-price">${escapeHtml(price)}</span><span class="hm-service-arrow">→</span></div>`;
    const body = `<div class="hm-service-body">${tag("p", "hm-s-eyebrow hm-service-category", item.category)}${tag("h3", "hm-service-title", item.name)}${tag("p", "hm-service-text", item.description)}${meta}</div>`;

    return `<article>${link("hm-service", text(item.link) || "/soins", `${imagePath ? image(imagePath, "hm-cover hm-service-photo") : ""}<span class="hm-service-shade"></span>${number}${body}`)}</article>`;
  });
  const gridClass = items.length === 1 ? " hm-services-grid--1" : items.length === 2 ? " hm-services-grid--2" : "";

  return `<section class="hm-band--soft hm-services"><div class="hm-services-inner"><div>${tag("p", "hm-s-eyebrow", content.subtitle)}${tag("h2", "hm-s-title hm-services-title", content.title)}</div><div class="hm-services-grid${gridClass}">${cards.join("")}</div></div></section>`;
}

function stars(rating: number, label = `${rating} étoiles sur 5`): string {
  const rounded = Math.round(rating);
  return `<span class="hm-stars" role="img" aria-label="${label}">${"★".repeat(rounded)}${"☆".repeat(5 - rounded)}</span>`;
}

function normalizedRating(value: unknown, fallback: number): number {
  const parsed = Number.parseFloat(String(value ?? fallback).replace(",", "."));
  return Number.isFinite(parsed) ? Math.max(0, Math.min(5, parsed)) : fallback;
}

function googleReviews(content: Content): string {
  const average = normalizedRating(content.averageRating, 5);
  const count = text(content.totalReviews);
  const cards = records(content.reviews)
    .filter((review) => filled(review.text))
    .map((review) => {
      const date = text(review.date) ? `<p class="hm-s-body hm-review-date">${escapeHtml(text(review.date))}</p>` : "";
      return `<article class="hm-review">${stars(normalizedRating(review.rating, 5))}${tag("blockquote", "hm-s-quote hm-review-text", review.text)}<footer class="hm-review-footer"><p class="hm-s-caps hm-review-name">${escapeHtml(text(review.name) || "Cliente Google")}</p>${date}</footer></article>`;
    })
    .join("");
  const score = `<p class="hm-reviews-score">${stars(average, `Note moyenne ${average.toFixed(1)} sur 5`)}<span>${average.toFixed(1)} · ${count ? `${escapeHtml(count)} avis sur Google` : "Avis publiés sur Google"}</span></p>`;
  const more = text(content.googleUrl)
    ? button("hm-btn--sage-line hm-reviews-button", text(content.googleUrl), text(content.buttonText) || "Voir tous les avis Google", true)
    : "";

  return `<section class="hm-band--soft hm-reviews"><div class="hm-reviews-inner">${tag("p", "hm-s-eyebrow", content.eyebrow ?? "Avis Google")}${tag("h2", "hm-s-title hm-reviews-title", content.title ?? "Elles partagent leur expérience")}${tag("p", "hm-s-body hm-reviews-text", content.subtitle)}${score}${cards ? `<div class="hm-reviews-grid">${cards}</div>` : ""}${more}</div></section>`;
}

const CONVERTERS: Record<string, (content: Content) => string> = {
  "hero-home": heroHome,
  hero: (content) => heroBanner(content, false),
  "hero-simple": (content) => heroBanner(content, false),
  "hero-compact": (content) => heroBanner(content, true),
  presentation,
  approche,
  tarifs,
  "contact-cta": contactCta,
  text: textSection,
  image: imageSection,
  quote: quoteSection,
  spacer,
  entreprise,
  "services-preview": servicesPreview,
  "google-reviews": googleReviews,
  "contact-layout": () => `<section data-dynamic="contact"></section>`,
  "contact-info": () => `<section data-dynamic="contact"></section>`,
  "contact-form": () => `<section data-dynamic="contact"></section>`,
  "google-map": () => `<section data-dynamic="map"></section>`,
};

function withFrame(content: Content, inner: string): string {
  const appearance = (content._appearance ?? {}) as Record<string, string | undefined>;
  const outer = [appearance.paddingTop, appearance.paddingBottom]
    .map((size, index) => (size && size !== "none" ? `hm-frame-${index === 0 ? "pt" : "pb"}-${size}` : ""))
    .filter(Boolean);
  const box = [
    appearance.width && appearance.width !== "full" ? `hm-frame-${appearance.width}` : "",
    appearance.radius && appearance.radius !== "none" ? `hm-frame-r-${appearance.radius}` : "",
    appearance.background && appearance.background !== "transparent" ? `hm-frame-${appearance.background}` : "",
  ].filter(Boolean);

  const boxed = box.length > 0 ? `<div class="${box.join(" ")}">${inner}</div>` : inner;
  return outer.length > 0 ? `<div class="${outer.join(" ")}">${boxed}</div>` : boxed;
}

function hideTitleIfAsked(content: Content): Content {
  const appearance = content._appearance as { showTitle?: boolean } | undefined;
  return appearance?.showTitle === false ? { ...content, title: "" } : content;
}

export interface SectionsConversion {
  html: string;
  /** Section types with no equivalent block: they are left out and must be reported to the editor. */
  unsupported: string[];
}

/** Translates the sections of the former page builder into GrapesJS content, with the same text, images and layout. */
export function sectionsToGrapes(sections: PageSection[]): SectionsConversion {
  const unsupported: string[] = [];
  const html = [...sections]
    .filter((section) => section.visible !== false)
    .sort((first, second) => first.sortOrder - second.sortOrder)
    .map((section) => {
      const convert = CONVERTERS[section.type];
      if (!convert) {
        unsupported.push(section.type);
        return "";
      }
      const content = hideTitleIfAsked(section.content ?? {});
      return withFrame(content, convert(content));
    })
    .join("");

  return { html, unsupported };
}
