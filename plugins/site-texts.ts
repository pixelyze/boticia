/**
 * Affiche les textes modifiés par Laëtitia à la place des textes
 * d'origine (i18n/locales/*.json). Charge aussi les listes changées (lues
 * par useSiteTextList).
 *
 * Le remplacement se fait au moment où un texte est traduit : il marche
 * quel que soit le moment où les fichiers de traduction se chargent, et
 * un texte modifié s'affiche tel quel, sans être lu comme une formule de
 * traduction ({…}, @, |). Il suit aussi l'aperçu en direct du mode
 * modification : l'état est réactif. En mode modification, chaque texte
 * modifiable porte en plus une marque invisible qui donne sa clé.
 *
 * Lu par le serveur pendant le rendu, puis transmis au navigateur avec la
 * page : pas de deuxième lecture. Si la lecture échoue, le site affiche
 * les textes d'origine et la page n'est pas gardée en cache.
 */
import type { Composer } from "vue-i18n";
import {
  emptyOverrides,
  textMarker,
  type SiteTextOverrides,
} from "~/utils/site-texts";
import type { SiteTextLists } from "~/utils/site-text-lists";
import {
  siteTextsForLocale,
  useSiteTextLists,
  useSiteTextMarkers,
  useSiteTextOverrides,
} from "~/composables/useSiteTexts";

export default defineNuxtPlugin({
  name: "site-texts",
  dependsOn: ["i18n:plugin"],
  async setup(nuxtApp) {
    const overrides = useSiteTextOverrides();
    const lists = useSiteTextLists();

    if (overrides.value === null) {
      try {
        const { fr, en, lists: changedLists } = await $fetch<
          SiteTextOverrides & { lists: SiteTextLists }
        >("/api/site-texts");
        overrides.value = { fr, en };
        lists.value = changedLists ?? {};
      } catch {
        overrides.value = emptyOverrides();
        lists.value = {};
        const event = useRequestEvent();
        if (event) event.context.pageDataFailed = true;
      }
    }

    const markers = useSiteTextMarkers();
    const i18n = nuxtApp.$i18n as unknown as Composer;
    i18n.setPostTranslationHandler((translated, key) => {
      if (typeof key !== "string") return translated;
      const texts = siteTextsForLocale(overrides.value, i18n.locale.value);
      const text = Object.hasOwn(texts, key) ? texts[key] : translated;
      const marker = markers.value?.[key];
      return marker === undefined ? text : `${text}${textMarker(marker)}`;
    });
  },
});
