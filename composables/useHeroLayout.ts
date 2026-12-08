/**
 * Mise en page du haut de l'accueil, choisie dans le tableau de bord
 * (Personnalisation). Enregistrée dans la catégorie « branding », comme les
 * couleurs : même lecture que useSiteTheme, donc pas d'appel en plus.
 *
 * - editorial : photo pleine page, texte en bas à gauche (par défaut)
 * - centered  : photo pleine page, texte au milieu
 * - framed    : photo encadrée de crème, texte en dessous
 *
 * Aperçu : « ?apercu=<mise en page> » dans un cadre (voir plus bas).
 */

export const HERO_LAYOUTS = [
  "editorial",
  "centered",
  "framed",
] as const;

export type HeroLayout = (typeof HERO_LAYOUTS)[number];

const DEFAULT_LAYOUT: HeroLayout = "editorial";

const isHeroLayout = (value: unknown): value is HeroLayout =>
  typeof value === "string" &&
  (HERO_LAYOUTS as readonly string[]).includes(value);

type BrandingConfig = { key: string; value?: { key?: string } };

export const useHeroLayout = () => {
  // Choix en cours dans le tableau de bord, visible tout de suite
  const chosen = useState<HeroLayout | null>("hero-layout-chosen", () => null);

  // Même clé et mêmes options que useSiteTheme : une seule lecture
  const { data } = useFetch<{ data?: BrandingConfig[] }>("/api/cms/config", {
    key: "site-branding",
    params: { category: "branding" },
  });

  const saved = computed(
    () => data.value?.data?.find((c) => c.key === "hero_layout")?.value?.key,
  );

  const layout = computed<HeroLayout>(() => {
    if (isHeroLayout(chosen.value)) return chosen.value;
    if (isHeroLayout(saved.value)) return saved.value;
    return DEFAULT_LAYOUT;
  });

  // Texte clair posé sur la photo (en-tête transparent) ou fond crème
  // (en-tête foncé)
  const isOverPhoto = computed(
    () => layout.value === "editorial" || layout.value === "centered",
  );

  const setLayout = (value: HeroLayout) => {
    chosen.value = value;
  };

  // Aperçu dans Personnalisation : l'accueil est affiché dans un cadre avec
  // « ?apercu=framed ». Appliqué après le chargement (la page peut venir
  // du cache), et seulement dans un cadre.
  const route = useRoute();
  onMounted(() => {
    const preview = route.query.apercu;
    if (window.self !== window.top && isHeroLayout(preview)) {
      // Rien ne bouge dans l'aperçu (main.css, « apercu-fige ») :
      // textes, photo, pétales, couleurs de l'en-tête
      document.documentElement.classList.add("apercu-fige");
      setLayout(preview);
    }
  });

  return { layout, isOverPhoto, setLayout };
};
