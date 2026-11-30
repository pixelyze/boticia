const DEFAULT_LOGO = "/logo-boticia.png";

/**
 * Validate that a logo URL is usable (starts with / or https?://).
 * Rejects corrupted values like "&/logo-boticia.png".
 */
function isValidLogoUrl(url: string): boolean {
  if (!url) return false;
  return url.startsWith("/") || url.startsWith("http://") || url.startsWith("https://");
}

/**
 * Sanitize logo URL: convert absolute Supabase URLs to relative proxy URLs.
 * This ensures the logo works from any network (localhost, LAN, production).
 */
function sanitizeLogoUrl(url: string): string {
  if (!url || !isValidLogoUrl(url)) return DEFAULT_LOGO;
  // Convert absolute Supabase storage URLs to relative proxy path
  const match = url.match(/\/storage\/v1(\/object\/public\/.+)$/);
  if (match) {
    return `/api/storage${match[1]}`;
  }
  return url;
}

/**
 * Logo du site, choisi dans le tableau de bord. Lu par le serveur, sans
 * cookie : la page est la même pour tous et peut être mise en cache.
 */
export const useSiteLogo = () => {
  // Choix en cours dans le tableau de bord, visible tout de suite
  const chosen = useState<string | null>("site-logo-chosen", () => null);

  const { data } = useFetch<{ data?: { value?: { url?: string } } }>(
    "/api/cms/config",
    { key: "site-logo", params: { key: "site_logo" } },
  );

  const logo = computed(() =>
    sanitizeLogoUrl(chosen.value ?? data.value?.data?.value?.url ?? ""),
  );

  const setLogo = (url: string) => {
    chosen.value = sanitizeLogoUrl(url);
  };

  return {
    logo,
    setLogo,
  };
};
