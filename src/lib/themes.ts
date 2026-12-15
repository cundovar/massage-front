export type ThemePreset = "helene" | "ayurveda" | "spa-luxe" | "nature" | "zen" | "energique";

export interface ThemeColors {
  primaryStart: string;
  primaryEnd: string;
  textPrimary: string;
  textSecondary: string;
  background: string;
  backgroundAlt: string;
  cardBg: string;
  cardBorder: string;
  /** Couleur d'accent lisible en texte (sur-titres, prix). Par défaut : accent mélangé au texte. */
  accentText?: string;
  /** Fond des bandes claires alternées. Par défaut : fond légèrement teinté. */
  band?: string;
  /** Fond des bandes fortes (appel à l'action, contact) et ses textes. Par défaut : couleurs du footer. */
  bandStrong?: string;
  onBandStrong?: string;
  bandStrongMuted?: string;
}

export interface ThemeConfig {
  name: string;
  description: string;
  colors: ThemeColors;
  dark: ThemeColors;
  typography: {
    fontHeading: string;
    /** Texte courant. Par défaut : Inter. */
    fontBody?: string;
    /** Petites capitales (sur-titres, menu, boutons). Par défaut : police du texte. */
    fontCaps?: string;
    headingWeight?: string;
    bodyWeight?: string;
  };
  buttons: {
    bg: string;
    text: string;
    border?: string;
    radius: string;
  };
  cards: {
    radius: string;
  };
  footer: {
    bg: string;
    text: string;
    textMuted: string;
    border: string;
    linkHover: string;
    accent: string;
    surface: string;
    glow: string;
    radius: string;
    patternOpacity: string;
  };
}

export const THEME_PRESETS: Record<ThemePreset, ThemeConfig> = {
  helene: {
    name: "Hélène",
    description: "Crème, or et vert sauge, identité de la maquette",
    colors: {
      primaryStart: "#D4AF37",
      primaryEnd: "#C49F2C",
      textPrimary: "#3B3633",
      textSecondary: "#6E665F",
      background: "#FDF8F1",
      backgroundAlt: "#FFFFFF",
      cardBg: "#F4EDE2",
      cardBorder: "#DCD2C3",
      accentText: "#8F6F17",
      band: "#E9DFD0",
      bandStrong: "#5E6650",
      onBandStrong: "#FDF8F1",
      bandStrongMuted: "#D8DCCB",
    },
    dark: {
      primaryStart: "#D4AF37",
      primaryEnd: "#C49F2C",
      textPrimary: "#F3ECDF",
      textSecondary: "#B8AA9A",
      background: "#241914",
      backgroundAlt: "#2C1F19",
      cardBg: "#3D2D25",
      cardBorder: "#4F3E34",
      accentText: "#D4AF37",
      band: "#33251F",
      bandStrong: "#3A3F2F",
      onBandStrong: "#F3ECDF",
      bandStrongMuted: "#B9C0A6",
    },
    typography: {
      fontHeading: "Cormorant Garamond",
      fontBody: "Mulish",
      fontCaps: "Jost",
      headingWeight: "300",
      bodyWeight: "300",
    },
    buttons: {
      bg: "#D4AF37",
      text: "#2A1D18",
      radius: "24px",
    },
    cards: {
      radius: "4px",
    },
    footer: {
      bg: "#F6EFE4",
      text: "#3B3633",
      textMuted: "#6E665F",
      border: "#DCD2C3",
      linkHover: "#8F6F17",
      accent: "#D4AF37",
      surface: "#1E1511",
      glow: "#D4AF37",
      radius: "0",
      patternOpacity: "0",
    },
  },
  ayurveda: {
    name: "Ayurveda",
    description: "Tons dores, chaleureux, tradition indienne",
    colors: {
      primaryStart: "#FFCE67",
      primaryEnd: "#F67E54",
      textPrimary: "#1A1A1A",
      textSecondary: "#525252",
      background: "#FDF8F3",
      backgroundAlt: "#FFFFFF",
      cardBg: "#FFFFFF",
      cardBorder: "#E7E5E4",
    },
    dark: {
      primaryStart: "#FFCE67",
      primaryEnd: "#F67E54",
      textPrimary: "#FAFAF9",
      textSecondary: "#A8A29E",
      background: "#1C1917",
      backgroundAlt: "#292524",
      cardBg: "#292524",
      cardBorder: "#44403C",
    },
    typography: {
      fontHeading: "DM Serif Display",
    },
    buttons: {
      bg: "linear-gradient(135deg, #FFCE67, #F67E54)",
      text: "#FFFFFF",
      radius: "9999px",
    },
    cards: {
      radius: "1rem",
    },
    footer: {
      bg: "#292524",
      text: "#FFFFFF",
      textMuted: "#A8A29E",
      border: "#292524",
      linkHover: "#FFCE67",
      accent: "#FFCE67",
      surface: "#1C1917",
      glow: "#F67E54",
      radius: "1.5rem",
      patternOpacity: "0.14",
    },
  },
  "spa-luxe": {
    name: "Spa Luxe",
    description: "Elegant, haut de gamme, beige et or",
    colors: {
      primaryStart: "#D4A574",
      primaryEnd: "#C4956A",
      textPrimary: "#292524",
      textSecondary: "#57534E",
      background: "#FAFAF9",
      backgroundAlt: "#F5F5F4",
      cardBg: "#FFFFFF",
      cardBorder: "#E7E5E4",
      
    },
    dark: {
      primaryStart: "#D4A574",
      primaryEnd: "#C4956A",
      textPrimary: "#FAFAF9",
      textSecondary: "#A8A29E",
      background: "#1C1917",
      backgroundAlt: "#292524",
      cardBg: "#292524",
      cardBorder: "#44403C",
    },
    typography: {
      fontHeading: "Playfair Display",
    },
    buttons: {
      bg: "#292524",
      text: "#FFFFFF",
      radius: "0.375rem",
    },
    cards: {
      radius: "0.5rem",
    },
    footer: {
      bg: "#292524",
      text: "#FAFAF9",
      textMuted: "#A8A29E",
      border: "#44403C",
      linkHover: "#D4A574",
      accent: "#D4A574",
      surface: "#1C1917",
      glow: "#C4956A",
      radius: "0.75rem",
      patternOpacity: "0.10",
    },
  },
  nature: {
    name: "Nature",
    description: "Bio, eco-responsable, vert et organique",
    colors: {
      primaryStart: "#059669",
      primaryEnd: "#047857",
      textPrimary: "#1A1A1A",
      textSecondary: "#4B5563",
      background: "#F0FDF4",
      backgroundAlt: "#FFFFFF",
      cardBg: "#FFFFFF",
      cardBorder: "#D1FAE5",
    },
    dark: {
      primaryStart: "#34D399",
      primaryEnd: "#10B981",
      textPrimary: "#ECFDF5",
      textSecondary: "#A7F3D0",
      background: "#022C22",
      backgroundAlt: "#064E3B",
      cardBg: "#064E3B",
      cardBorder: "#047857",
    },
    typography: {
      fontHeading: "DM Serif Display",
    },
    buttons: {
      bg: "#059669",
      text: "#FFFFFF",
      radius: "0.75rem",
    },
    cards: {
      radius: "1.5rem",
    },
    footer: {
      bg: "#064E3B",
      text: "#ECFDF5",
      textMuted: "#A7F3D0",
      border: "#047857",
      linkHover: "#34D399",
      accent: "#34D399",
      surface: "#022C22",
      glow: "#10B981",
      radius: "1.5rem",
      patternOpacity: "0.16",
    },
  },
  zen: {
    name: "Zen",
    description: "Minimaliste, calme, gris et blanc",
    colors: {
      primaryStart: "#78716C",
      primaryEnd: "#57534E",
      textPrimary: "#1C1917",
      textSecondary: "#57534E",
      background: "#FFFFFF",
      backgroundAlt: "#FAFAF9",
      cardBg: "#FFFFFF",
      cardBorder: "#E7E5E4",
    },
    dark: {
      primaryStart: "#A8A29E",
      primaryEnd: "#78716C",
      textPrimary: "#FAFAF9",
      textSecondary: "#A8A29E",
      background: "#1C1917",
      backgroundAlt: "#292524",
      cardBg: "#292524",
      cardBorder: "#44403C",
    },
    typography: {
      fontHeading: "Inter",
    },
    buttons: {
      bg: "transparent",
      text: "#1C1917",
      border: "#1C1917",
      radius: "0",
    },
    cards: {
      radius: "0",
    },
    footer: {
      bg: "#FAFAF9",
      text: "#1C1917",
      textMuted: "#78716C",
      border: "#E7E5E4",
      linkHover: "#57534E",
      accent: "#78716C",
      surface: "#FFFFFF",
      glow: "#E7E5E4",
      radius: "0",
      patternOpacity: "0.06",
    },
  },
  energique: {
    name: "Energique",
    description: "Dynamique, sportif, orange et chaleur",
    colors: {
      primaryStart: "#EA580C",
      primaryEnd: "#DC2626",
      textPrimary: "#1A1A1A",
      textSecondary: "#525252",
      background: "#FFFBEB",
      backgroundAlt: "#FEF3C7",
      cardBg: "#FFFFFF",
      cardBorder: "#FED7AA",
    },
    dark: {
      primaryStart: "#FB923C",
      primaryEnd: "#F97316",
      textPrimary: "#FFF7ED",
      textSecondary: "#FDBA74",
      background: "#431407",
      backgroundAlt: "#7C2D12",
      cardBg: "#7C2D12",
      cardBorder: "#9A3412",
    },
    typography: {
      fontHeading: "DM Serif Display",
    },
    buttons: {
      bg: "linear-gradient(135deg, #EA580C, #DC2626)",
      text: "#FFFFFF",
      radius: "0.5rem",
    },
    cards: {
      radius: "0.75rem",
    },
    footer: {
      bg: "#7C2D12",
      text: "#FFF7ED",
      textMuted: "#FDBA74",
      border: "#9A3412",
      linkHover: "#FB923C",
      accent: "#FB923C",
      surface: "#431407",
      glow: "#DC2626",
      radius: "1rem",
      patternOpacity: "0.18",
    },
  },
};

const LIGHT_TEXT = "#FFFFFF";
const DARK_TEXT = "#1C1917";

function relativeLuminance(hex: string): number | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const value = Number.parseInt(match[1], 16);
  const channel = (shift: number) => {
    const c = ((value >> shift) & 0xff) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0);
}

function contrastRatio(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Texte le plus lisible (blanc ou foncé) sur toute la largeur du dégradé principal. */
export function readableTextOn(...backgrounds: string[]): string {
  const luminances = backgrounds.map(relativeLuminance).filter((value): value is number => value !== null);
  if (luminances.length === 0) return LIGHT_TEXT;
  const light = relativeLuminance(LIGHT_TEXT) ?? 1;
  const dark = relativeLuminance(DARK_TEXT) ?? 0;
  const worstWithLight = Math.min(...luminances.map((value) => contrastRatio(light, value)));
  const worstWithDark = Math.min(...luminances.map((value) => contrastRatio(dark, value)));
  return worstWithLight >= worstWithDark ? LIGHT_TEXT : DARK_TEXT;
}

/** Polices chargées par next/font dans app/layout.tsx : nom de famille -> variable CSS. */
const FONT_VARIABLES: Record<string, string> = {
  "Cormorant Garamond": "var(--font-cormorant)",
  Jost: "var(--font-jost)",
  Mulish: "var(--font-mulish)",
  "DM Serif Display": "var(--font-serif)",
  "Playfair Display": "var(--font-playfair)",
  Inter: "var(--font-sans)",
};

function fontStack(family: string, generic: string): string {
  const variable = FONT_VARIABLES[family];
  return `${variable ? `${variable}, ` : ""}"${family}", ${generic}`;
}

/** Couleurs dérivées : valeur du thème si elle existe, sinon calculée depuis ses couleurs de base. */
function derivedColors(colors: ThemeColors, accent: string, hasCustomAccent: boolean, strong: { bg: string; text: string; muted: string }) {
  return {
    accentText: !hasCustomAccent && colors.accentText
      ? colors.accentText
      : `color-mix(in srgb, ${accent} 45%, ${colors.textPrimary})`,
    band: colors.band ?? `color-mix(in srgb, ${accent} 10%, ${colors.background})`,
    bandStrong: colors.bandStrong ?? strong.bg,
    onBandStrong: colors.onBandStrong ?? strong.text,
    bandStrongMuted: colors.bandStrongMuted ?? strong.muted,
  };
}

export function generateThemeCSS(theme: ThemeConfig, customAccentColor?: string): string {
  const primaryStart = customAccentColor || theme.colors.primaryStart;
  const primaryEnd = theme.colors.primaryEnd;
  const darkPrimaryStart = customAccentColor || theme.dark.primaryStart;
  const darkPrimaryEnd = theme.dark.primaryEnd;
  const hasCustomAccent = Boolean(customAccentColor);
  const light = derivedColors(theme.colors, primaryStart, hasCustomAccent, {
    bg: theme.footer.bg,
    text: theme.footer.text,
    muted: theme.footer.textMuted,
  });
  const dark = derivedColors(theme.dark, darkPrimaryStart, hasCustomAccent, {
    bg: theme.footer.surface,
    text: theme.dark.textPrimary,
    muted: theme.dark.textSecondary,
  });
  const fontBody = theme.typography.fontBody ?? "Inter";

  return `
    :root, [data-theme="light"] {
      --primary-start: ${primaryStart};
      --primary-end: ${primaryEnd};
      --gradient-primary: linear-gradient(135deg, ${primaryStart} 0%, ${primaryEnd} 100%);
      --text-on-primary: ${readableTextOn(primaryStart, primaryEnd)};

      --text-primary: ${theme.colors.textPrimary};
      --text-secondary: ${theme.colors.textSecondary};

      --background: ${theme.colors.background};
      --background-alt: ${theme.colors.backgroundAlt};

      --card-bg: ${theme.colors.cardBg};
      --card-border: ${theme.colors.cardBorder};
      --card-radius: ${theme.cards.radius};

      --btn-bg: ${theme.buttons.bg};
      --btn-text: ${theme.buttons.text};
      --btn-border: ${theme.buttons.border || "transparent"};
      --btn-radius: ${theme.buttons.radius};

      --font-heading: ${fontStack(theme.typography.fontHeading, "serif")};
      --font-body: ${fontStack(fontBody, "sans-serif")};
      --font-caps: ${fontStack(theme.typography.fontCaps ?? fontBody, "sans-serif")};
      --heading-weight: ${theme.typography.headingWeight ?? "400"};
      --body-weight: ${theme.typography.bodyWeight ?? "400"};

      --accent-text: ${light.accentText};
      --band: ${light.band};
      --band-strong: ${light.bandStrong};
      --on-band-strong: ${light.onBandStrong};
      --band-strong-muted: ${light.bandStrongMuted};

      --color-primary-start: ${primaryStart};
      --color-primary-end: ${primaryEnd};
      --color-text-primary: ${theme.colors.textPrimary};
      --color-text-secondary: ${theme.colors.textSecondary};
      --color-background: ${theme.colors.background};
      --color-background-alt: ${theme.colors.backgroundAlt};

      --footer-bg: ${theme.footer.bg};
      --footer-text: ${theme.footer.text};
      --footer-text-muted: ${theme.footer.textMuted};
      --footer-border: ${theme.footer.border};
      --footer-link-hover: ${theme.footer.linkHover};
      --footer-accent: ${customAccentColor || theme.footer.accent};
      --footer-surface: ${theme.footer.surface};
      --footer-glow: ${customAccentColor || theme.footer.glow};
      --footer-radius: ${theme.footer.radius};
      --footer-pattern-opacity: ${theme.footer.patternOpacity};
    }

    [data-theme="dark"] {
      --primary-start: ${darkPrimaryStart};
      --primary-end: ${darkPrimaryEnd};
      --gradient-primary: linear-gradient(135deg, ${darkPrimaryStart} 0%, ${darkPrimaryEnd} 100%);
      --text-on-primary: ${readableTextOn(darkPrimaryStart, darkPrimaryEnd)};

      --text-primary: ${theme.dark.textPrimary};
      --text-secondary: ${theme.dark.textSecondary};

      --background: ${theme.dark.background};
      --background-alt: ${theme.dark.backgroundAlt};

      --card-bg: ${theme.dark.cardBg};
      --card-border: ${theme.dark.cardBorder};

      --accent-text: ${dark.accentText};
      --band: ${dark.band};
      --band-strong: ${dark.bandStrong};
      --on-band-strong: ${dark.onBandStrong};
      --band-strong-muted: ${dark.bandStrongMuted};

      --color-primary-start: ${darkPrimaryStart};
      --color-primary-end: ${darkPrimaryEnd};
      --color-text-primary: ${theme.dark.textPrimary};
      --color-text-secondary: ${theme.dark.textSecondary};
      --color-background: ${theme.dark.background};
      --color-background-alt: ${theme.dark.backgroundAlt};

      --footer-bg: ${theme.footer.surface};
      --footer-text: ${theme.dark.textPrimary};
      --footer-text-muted: ${theme.dark.textSecondary};
      --footer-border: ${theme.dark.cardBorder};
    }
  `;
}
