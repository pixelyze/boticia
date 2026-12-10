export interface ThemeColor {
  key: string;
  name: string;
  hex: string;
  description: string;
}

export const THEME_COLORS: ThemeColor[] = [
  { key: "cream", name: "Crème", hex: "#E8E4DD", description: "Chaud, classique" },
  { key: "sable-rose", name: "Sable rosé", hex: "#E4DCD3", description: "Romantique, mariage" },
  { key: "perle", name: "Perle", hex: "#E0DEE5", description: "Minimal, épuré" },
  { key: "champagne", name: "Champagne", hex: "#E5E0D8", description: "Luxe, chaleureux" },
  { key: "blush", name: "Blush", hex: "#EDDAD4", description: "Féminin, doux" },
  { key: "sauge", name: "Sauge", hex: "#E0E2DD", description: "Nature, botanique" },
];

const DEFAULT_COLOR = THEME_COLORS[0];

/**
 * Couleur des textes d'accent : petits titres en capitales, numéros, carte
 * du studio. Des tons assez foncés pour rester lisibles sur les fonds clairs.
 * Les verts reprennent la charte de Laëtitia (Instagram), assombris.
 */
export const ACCENT_COLORS: ThemeColor[] = [
  { key: "orange", name: "Orange", hex: "#F97316", description: "Vif, d'origine" },
  { key: "terracotta", name: "Terracotta", hex: "#A9603A", description: "Chaud, terre" },
  { key: "sauge", name: "Sauge", hex: "#6B8578", description: "Doux, botanique" },
  { key: "eucalyptus", name: "Eucalyptus", hex: "#4E6A5D", description: "Profond, naturel" },
  { key: "foret", name: "Vert forêt", hex: "#3F5A4E", description: "Sombre, élégant" },
  { key: "olive", name: "Olive", hex: "#5C6B3E", description: "Champêtre" },
  { key: "vert-vif", name: "Vert vif", hex: "#15803D", description: "Pétillant, frais" },
];

const DEFAULT_ACCENT = ACCENT_COLORS[0];

export interface HeadingFont {
  key: string;
  name: string;
  family: string;
  body: string;
  description: string;
}

/**
 * Polices du site : chaque choix est un duo, police des titres et police
 * des paragraphes. Le duo s'applique par l'attribut data-fonts de <html> ;
 * les polices elles-mêmes sont dans assets/css/main.css. « family » et
 * « body » servent seulement aux exemples de la carte (Personnalisation).
 * Toutes sont chargées par Google Fonts (nuxt.config.ts), mais le navigateur
 * ne télécharge que celles qui s'affichent.
 */
export const HEADING_FONTS: HeadingFont[] = [
  {
    key: "playfair",
    name: "Classique",
    family: '"Playfair Display", serif',
    body: '"Source Serif 4", serif',
    description: "Playfair Display et Source Serif 4",
  },
  {
    key: "mixte",
    name: "Mixte",
    family: '"Playfair Display", serif',
    body: '"DM Sans", sans-serif',
    description: "Playfair Display et DM Sans",
  },
  {
    key: "jost",
    name: "Moderne",
    family: "Jost, sans-serif",
    body: '"DM Sans", sans-serif',
    description: "Jost et DM Sans",
  },
];

const DEFAULT_FONT = HEADING_FONTS[0];

function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r} ${g} ${b}`;
}

function hexToLightRgb(hex: string): string {
  const r = Math.round((parseInt(hex.slice(1, 3), 16) + 255) / 2);
  const g = Math.round((parseInt(hex.slice(3, 5), 16) + 255) / 2);
  const b = Math.round((parseInt(hex.slice(5, 7), 16) + 255) / 2);
  return `${r} ${g} ${b}`;
}

const findColor = (key?: string | null) =>
  THEME_COLORS.find((c) => c.key === key);

const findAccent = (key?: string | null) =>
  ACCENT_COLORS.find((c) => c.key === key);

const findFont = (key?: string | null) =>
  HEADING_FONTS.find((f) => f.key === key);

interface BrandingConfig {
  key: string;
  value?: { key?: string };
}

/**
 * Couleur du site, choisie dans le tableau de bord. Lue par le serveur, sans
 * cookie : la page est la même pour tous et peut être mise en cache.
 */
export const useSiteTheme = () => {
  // Choix en cours dans le tableau de bord, visible tout de suite
  const chosen = useState<string | null>("site-theme-chosen", () => null);
  const chosenAccent = useState<string | null>(
    "site-accent-chosen",
    () => null,
  );
  const chosenFont = useState<string | null>("site-font-chosen", () => null);

  // Toute la catégorie « branding » en une seule lecture. Une couleur jamais
  // choisie est simplement absente de la liste : pas d'erreur, donc la page
  // reste en cache.
  const { data } = useFetch<{ data?: BrandingConfig[] }>("/api/cms/config", {
    key: "site-branding",
    params: { category: "branding" },
  });

  const savedKey = (key: string) =>
    data.value?.data?.find((c) => c.key === key)?.value?.key;

  const theme = computed(
    () =>
      findColor(chosen.value) ??
      findColor(savedKey("site_theme")) ??
      DEFAULT_COLOR,
  );

  const accent = computed(
    () =>
      findAccent(chosenAccent.value) ??
      findAccent(savedKey("site_accent")) ??
      DEFAULT_ACCENT,
  );

  const headingFont = computed(
    () =>
      findFont(chosenFont.value) ??
      findFont(savedKey("site_heading_font")) ??
      DEFAULT_FONT,
  );

  // Inject CSS variable via useHead — works on both SSR and client
  useHead({
    htmlAttrs: {
      "data-fonts": computed(() => headingFont.value.key),
      style: computed(
        () =>
          `--color-cream: ${hexToRgb(theme.value.hex)}; --color-cream-light: ${hexToLightRgb(theme.value.hex)}; --color-accent: ${hexToRgb(accent.value.hex)};`
      ),
    },
  });

  const setTheme = (color: ThemeColor) => {
    chosen.value = color.key;
  };

  const setAccent = (color: ThemeColor) => {
    chosenAccent.value = color.key;
  };

  const setHeadingFont = (font: HeadingFont) => {
    chosenFont.value = font.key;
  };

  return {
    theme,
    colors: THEME_COLORS,
    setTheme,
    accent,
    accentColors: ACCENT_COLORS,
    setAccent,
    headingFont,
    headingFonts: HEADING_FONTS,
    setHeadingFont,
  };
};
