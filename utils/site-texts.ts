/**
 * Textes du site que Laëtitia peut modifier sur les pages publiques.
 *
 * Les textes d'origine restent dans i18n/locales/*.json. Ceux qu'elle
 * change sont gardés dans la table site_texts (français et anglais) et
 * remplacent l'original à l'affichage. Le japonais affiche le nouveau
 * texte anglais d'un texte modifié.
 *
 * Ce fichier sert au site et au serveur : mêmes règles des deux côtés.
 */

export const SITE_TEXT_LOCALES = ["fr", "en"] as const;
export type SiteTextLocale = (typeof SITE_TEXT_LOCALES)[number];
export type SiteTextOverrides = Record<SiteTextLocale, Record<string, string>>;

export const SITE_TEXT_MAX_LENGTH = 1500;

/** Un texte en français et en anglais. */
export type SiteTextDraft = Record<SiteTextLocale, string>;

/** Changements appliqués sur la page mais pas encore publiés (clé → texte). */
export type SiteTextPending = Record<string, SiteTextDraft>;

/** Texte publié d'une clé : modifié s'il l'a été, sinon l'original. */
export function publishedText(
  saved: SiteTextOverrides,
  originals: SiteTextOverrides,
  key: string,
): SiteTextDraft {
  return {
    fr: saved.fr[key] ?? originals.fr[key] ?? "",
    en: saved.en[key] ?? originals.en[key] ?? "",
  };
}

/**
 * Textes à afficher : les textes publiés, plus les changements pas encore
 * publiés. Un texte égal à l'original n'est pas répété.
 */
export function withPending(
  saved: SiteTextOverrides,
  pending: SiteTextPending,
  originals: SiteTextOverrides,
): SiteTextOverrides {
  const next: SiteTextOverrides = { fr: { ...saved.fr }, en: { ...saved.en } };
  for (const [key, draft] of Object.entries(pending)) {
    for (const locale of SITE_TEXT_LOCALES) {
      if (draft[locale] === originals[locale][key]) delete next[locale][key];
      else next[locale][key] = draft[locale];
    }
  }
  return next;
}

/**
 * Ajoute un changement à ceux qui attendent d'être publiés. Un texte
 * revenu à sa version publiée n'attend plus rien : il sort de la liste.
 */
export function addPending(
  pending: SiteTextPending,
  key: string,
  draft: SiteTextDraft,
  saved: SiteTextOverrides,
  originals: SiteTextOverrides,
): SiteTextPending {
  const { [key]: _, ...next } = pending;
  const published = publishedText(saved, originals, key);
  const unchanged = SITE_TEXT_LOCALES.every(
    (locale) => draft[locale] === published[locale],
  );
  return unchanged ? next : { ...next, [key]: draft };
}

/** Groupes de textes des pages publiques (le reste ne bouge pas). */
const EDITABLE_NAMESPACES = new Set([
  "hero",
  "intro",
  "features",
  "alacarte",
  "testimonials",
  "process",
  "weddings",
  "events",
  "workshops",
  "creations",
  "about",
  "faq",
  // Mentions légales : Laëtitia est la directrice de la publication
  "legal",
]);

/**
 * Boutons, textes pour lecteurs d'écran et d'images : jamais modifiés.
 * Un bouton s'appelle « cta », « cta_primary », « cta_secondary » ou
 * contient « button ». Le titre et la phrase d'une fin de page
 * (« cta_title », « cta_desc », « cta_hint », « cta_text ») restent
 * modifiables.
 */
const LOCKED_KEY = /^cta(_primary|_secondary)?$|button|aria|alt|placeholder/;

export function emptyOverrides(): SiteTextOverrides {
  return { fr: {}, en: {} };
}

/**
 * Vrai pour un texte de page que Laëtitia peut changer : un texte simple
 * d'un groupe public, avec des lettres, sans mot variable ({date}, {n}…).
 */
export function isEditableText(key: string, original: unknown): boolean {
  const parts = key.split(".");
  if (parts.length < 2 || !EDITABLE_NAMESPACES.has(parts[0])) return false;
  if (LOCKED_KEY.test(parts[parts.length - 1])) return false;
  // Un texte sans lettre (guillemets « ») n'est pas un contenu à modifier
  return (
    typeof original === "string" &&
    !/[{}]/.test(original) &&
    /\p{L}/u.test(original)
  );
}

/** Lit une clé « weddings.title » dans un fichier de traduction. */
export function readMessage(
  messages: Record<string, unknown>,
  key: string,
): unknown {
  return key
    .split(".")
    .reduce<unknown>(
      (node, part) =>
        node && typeof node === "object"
          ? (node as Record<string, unknown>)[part]
          : undefined,
      messages,
    );
}

/** { "weddings.title": x } → { weddings: { title: x } } */
export function toNestedMessages<T>(
  flat: Record<string, T>,
): Record<string, unknown> {
  const nested: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split(".");
    let node = nested;
    for (const part of parts.slice(0, -1)) {
      node[part] = (node[part] as Record<string, unknown>) ?? {};
      node = node[part] as Record<string, unknown>;
    }
    node[parts[parts.length - 1]] = value;
  }
  return nested;
}

export type CleanResult = { ok: true; text: string } | { ok: false };

/**
 * Nettoie un texte envoyé par le formulaire : texte simple sur une ligne,
 * sans balise. Un texte vide veut dire « revenir au texte d'origine ».
 */
export function cleanSiteText(value: unknown): CleanResult {
  if (typeof value !== "string") return { ok: false };
  const text = value
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (/[<>]/.test(text) || text.length > SITE_TEXT_MAX_LENGTH) {
    return { ok: false };
  }
  return { ok: true, text };
}

/**
 * Mode modification : chaque texte modifiable porte une marque invisible
 * (caractères sans largeur) qui donne sa clé. L'outil sait ainsi d'où
 * vient un texte affiché, même si 2 clés ont les mêmes mots.
 */
const MARK_START = "\u2061";
const MARK_END = "\u2064";
const MARK_DIGITS = ["\u2062", "\u2063"];

export function textMarker(index: number): string {
  const digits = index
    .toString(2)
    .split("")
    .map((digit) => MARK_DIGITS[Number(digit)])
    .join("");
  return `${MARK_START}${digits}${MARK_END}`;
}

/** Numéros des marques présentes dans un texte affiché. */
export function readTextMarkers(text: string): number[] {
  const pattern = new RegExp(
    `${MARK_START}([${MARK_DIGITS.join("")}]+)${MARK_END}`,
    "g",
  );
  return [...text.matchAll(pattern)].map((match) =>
    parseInt(
      [...match[1]].map((char) => MARK_DIGITS.indexOf(char)).join(""),
      2,
    ),
  );
}

/**
 * « Aix-en-Provence » ne se coupe jamais en fin de ligne : des liants
 * invisibles autour des tirets empêchent la coupure.
 */
export function keepPlaceNamesTogether(text: string): string {
  return text.replace(/Aix-en-Provence/g, "Aix⁠-⁠en⁠-⁠Provence");
}

/**
 * Grands titres qui portent un mot-clé : la fenêtre de modification
 * rappelle de le garder. Volume : recherches par mois en France
 * (SE Ranking, seo/keywords.md), seulement quand il a été mesuré.
 */
export const TITLE_KEYWORDS: Record<
  string,
  { fr: string; en: string; volume?: number }
> = {
  "hero.heading_trade": {
    fr: "design floral mariage",
    en: "wedding floral design",
  },
  "weddings.title": { fr: "design floral mariage", en: "wedding floral design" },
  "events.title": {
    fr: "fleuriste événementiel",
    en: "event florist",
    volume: 320,
  },
};
