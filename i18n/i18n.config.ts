/**
 * Réglages de vue-i18n.
 *
 * Japonais : un texte absent du fichier japonais s'affiche en anglais.
 * Les textes modifiés par Laëtitia suivent la même règle (voir
 * plugins/site-texts.ts) : le japonais affiche le nouvel anglais.
 */
export default defineI18nConfig(() => ({
  fallbackLocale: { ja: ["en"] },
}));
