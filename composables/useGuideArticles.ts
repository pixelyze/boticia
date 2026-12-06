/**
 * Articles du guide d'utilisation (guide.articles.<slug> des fichiers de
 * langue), en texte simple. Servent à la page Guide et à l'astuce de
 * l'accueil du tableau de bord.
 */
import { useI18n } from "vue-i18n";

export type GuideBlock = {
  h?: string;
  p?: string;
  tip?: string;
  steps?: string[];
  list?: string[];
};
export type GuideArticle = {
  title: string;
  summary: string;
  blocks: GuideBlock[];
};

export function useGuideArticles() {
  const { tm, rt } = useI18n();

  // Lit un message (texte, liste ou objet) et renvoie du texte simple.
  // Un message compilé est une fonction ou un objet avec un « type » chiffré.
  const isMessage = (m: object) =>
    typeof (m as { type?: unknown }).type === "number" ||
    typeof (m as { t?: unknown }).t === "number";

  const resolve = (m: unknown): unknown => {
    if (typeof m === "string") return m;
    if (Array.isArray(m)) return m.map(resolve);
    if (m && typeof m === "object" && !isMessage(m)) {
      return Object.fromEntries(
        Object.entries(m as Record<string, unknown>).map(([k, v]) => [
          k,
          resolve(v),
        ]),
      );
    }
    return rt(m as Parameters<typeof rt>[0]);
  };

  const articles = computed(
    () => resolve(tm("guide.articles")) as Record<string, GuideArticle>,
  );

  /** Toutes les astuces du guide, avec l'article d'où elles viennent */
  const tips = computed(() =>
    Object.entries(articles.value).flatMap(([slug, article]) =>
      (article.blocks ?? [])
        .filter((block) => block.tip)
        .map((block) => ({ slug, text: block.tip as string })),
    ),
  );

  return { articles, tips };
}
