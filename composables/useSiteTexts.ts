/**
 * Textes du site modifiés par Laëtitia : état partagé. Le chargement et
 * l'affichage se font dans plugins/site-texts.ts, la modification dans
 * components/site-texts/.
 */
import { useI18n } from "vue-i18n";
import {
  emptyOverrides,
  textMarker,
  type SiteTextOverrides,
} from "~/utils/site-texts";
import {
  SITE_TEXT_LISTS,
  currentListItems,
  listItemKey,
  parseAddedItemKey,
  type SiteTextListField,
  type SiteTextLists,
} from "~/utils/site-text-lists";

/** Textes modifiés, chargés une fois par page (voir le plugin). */
export const useSiteTextOverrides = () =>
  useState<SiteTextOverrides | null>("site-texts", () => null);

/**
 * Mode modification seulement : numéro de la marque invisible ajoutée à
 * chaque texte modifiable (clé → numéro). null hors du mode.
 */
export const useSiteTextMarkers = () =>
  useState<Record<string, number> | null>("site-text-markers", () => null);

/**
 * Textes à appliquer pour une langue. L'anglais et le japonais prennent
 * les textes anglais : le japonais affiche le nouvel anglais.
 */
export function siteTextsForLocale(
  overrides: SiteTextOverrides | null,
  locale: string,
): Record<string, string> {
  const texts = overrides ?? emptyOverrides();
  return locale === "fr" ? texts.fr : texts.en;
}

/** Listes changées (ordre, éléments ajoutés, icônes). */
export const useSiteTextLists = () =>
  useState<SiteTextLists | null>("site-text-lists", () => null);

/**
 * Mode modification seulement : liste où ajouter un élément (le bouton
 * « Ajouter » sous la liste la demande, l'outil ouvre la fenêtre).
 */
export const useSiteTextListAddRequest = () =>
  useState<string | null>("site-text-list-add", () => null);

export type SiteTextListEntry = {
  id: string;
  icon: string;
} & Record<SiteTextListField, string>;

/**
 * Éléments à afficher pour une liste d'une page publique, avec leurs
 * textes dans la langue de la page. Suit les listes changées et l'aperçu
 * du mode modification.
 */
export function useSiteTextList(listId: string) {
  const { t, locale } = useI18n();
  const overrides = useSiteTextOverrides();
  const lists = useSiteTextLists();
  const markers = useSiteTextMarkers();
  const definition = SITE_TEXT_LISTS[listId];

  // Élément ajouté : pas de texte d'origine, il vient des textes modifiés
  const text = (key: string) => {
    if (!parseAddedItemKey(key)) return t(key);
    const value = siteTextsForLocale(overrides.value, locale.value)[key] ?? "";
    const marker = markers.value?.[key];
    return marker === undefined ? value : `${value}${textMarker(marker)}`;
  };

  return computed<SiteTextListEntry[]>(() =>
    currentListItems(lists.value, listId).map((item) => {
      const entry = { id: item.id, icon: item.icon ?? "" } as SiteTextListEntry;
      for (const field of definition.fields) {
        entry[field] = text(listItemKey(listId, item.id, field));
      }
      return entry;
    }),
  );
}
