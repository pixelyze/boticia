/**
 * Alternative des photos (attribut alt) : une par langue, en base
 * (alt_fr, alt_en, alt_ja). Une langue vide n'est jamais remplacée par
 * une autre : la photo est signalée dans le tableau de bord.
 */

export const ALT_LOCALES = ["fr", "en", "ja"] as const;
export type AltLocale = (typeof ALT_LOCALES)[number];

export const ALT_MAX = 200;

export interface PhotoAlts {
  alt_fr?: string | null;
  alt_en?: string | null;
  alt_ja?: string | null;
}

export function localizeAlt(
  photo: PhotoAlts,
  locale: AltLocale,
): string | null {
  return photo[`alt_${locale}`]?.trim() || null;
}

export function missingAltLocales(photo: PhotoAlts): AltLocale[] {
  return ALT_LOCALES.filter((locale) => !localizeAlt(photo, locale));
}
