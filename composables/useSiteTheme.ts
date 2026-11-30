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

/**
 * Couleur du site, choisie dans le tableau de bord. Lue par le serveur, sans
 * cookie : la page est la même pour tous et peut être mise en cache.
 */
export const useSiteTheme = () => {
  // Choix en cours dans le tableau de bord, visible tout de suite
  const chosen = useState<string | null>("site-theme-chosen", () => null);

  const { data } = useFetch<{ data?: { value?: { key?: string } } }>(
    "/api/cms/config",
    { key: "site-theme", params: { key: "site_theme" } },
  );

  const theme = computed(
    () =>
      findColor(chosen.value) ??
      findColor(data.value?.data?.value?.key) ??
      DEFAULT_COLOR,
  );

  // Inject CSS variable via useHead — works on both SSR and client
  useHead({
    htmlAttrs: {
      style: computed(
        () =>
          `--color-cream: ${hexToRgb(theme.value.hex)}; --color-cream-light: ${hexToLightRgb(theme.value.hex)};`
      ),
    },
  });

  const setTheme = (color: ThemeColor) => {
    chosen.value = color.key;
  };

  return {
    theme,
    colors: THEME_COLORS,
    setTheme,
  };
};
