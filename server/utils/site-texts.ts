/**
 * Textes du site modifiés par Laëtitia : lecture et enregistrement
 * (table site_texts). Les règles communes sont dans utils/site-texts.ts.
 *
 * Les textes d'origine viennent des fichiers i18n/locales/*.json, lus
 * tels quels (voir nitro.serverAssets dans nuxt.config.ts).
 */
import {
  SITE_TEXT_LOCALES,
  cleanSiteText,
  emptyOverrides,
  isEditableText,
  readMessage,
  type SiteTextLocale,
  type SiteTextOverrides,
} from "~/utils/site-texts";
import {
  cleanListItems,
  defaultListItems,
  parseAddedItemKey,
  sameListItems,
  type SiteTextListItem,
  type SiteTextLists,
} from "~/utils/site-text-lists";
import { getSupabase } from "./supabase";

export type LocaleFiles = Record<SiteTextLocale, Record<string, unknown>>;

let localeFiles: Promise<LocaleFiles> | null = null;

export function loadLocaleFiles(): Promise<LocaleFiles> {
  localeFiles ??= (async () => {
    const storage = useStorage("assets:locales");
    const [fr, en] = await Promise.all([
      storage.getItem<Record<string, unknown>>("fr.json"),
      storage.getItem<Record<string, unknown>>("en.json"),
    ]);
    if (!fr || !en) throw new Error("Locale files missing");
    return { fr, en };
  })();
  return localeFiles;
}

/**
 * Texte d'origine d'une clé, s'il est modifiable. Un élément de liste
 * ajouté n'a pas de texte d'origine : texte vide.
 */
export function originalText(
  files: LocaleFiles,
  key: string,
  locale: SiteTextLocale,
): string | null {
  if (parseAddedItemKey(key)) return "";
  const original = readMessage(files[locale], key);
  return isEditableText(key, readMessage(files.fr, key)) &&
    typeof original === "string"
    ? original
    : null;
}

/** Tous les textes d'origine modifiables, en français et en anglais. */
export function editableOriginals(files: LocaleFiles): SiteTextOverrides {
  const originals = emptyOverrides();
  const walk = (node: Record<string, unknown>, prefix: string) => {
    for (const [part, value] of Object.entries(node)) {
      const key = prefix ? `${prefix}.${part}` : part;
      if (value && typeof value === "object") {
        walk(value as Record<string, unknown>, key);
      } else if (isEditableText(key, value)) {
        for (const locale of SITE_TEXT_LOCALES) {
          const text = originalText(files, key, locale);
          if (text !== null) originals[locale][key] = text;
        }
      }
    }
  };
  walk(files.fr, "");
  return originals;
}

export async function loadSiteTexts(): Promise<SiteTextOverrides> {
  const { data, error } = await getSupabase()
    .from("site_texts")
    .select("key, locale, value");
  if (error) throw error;
  const overrides = emptyOverrides();
  for (const row of data ?? []) {
    if (row.locale === "fr" || row.locale === "en") {
      overrides[row.locale as SiteTextLocale][row.key] = row.value;
    }
  }
  return overrides;
}

/** Listes changées, vérifiées (une ligne abîmée est ignorée). */
export async function loadSiteTextLists(): Promise<SiteTextLists> {
  const { data, error } = await getSupabase()
    .from("site_text_lists")
    .select("list_id, items");
  if (error) throw error;
  const lists: SiteTextLists = {};
  for (const row of data ?? []) {
    const items = cleanListItems(row.list_id, row.items);
    if (items) lists[row.list_id] = items;
  }
  return lists;
}

export type SiteTextListChange = {
  listId: string;
  /** null : revenir à la liste d'origine */
  items: SiteTextListItem[] | null;
};

/** Vérifie une liste envoyée. Renvoie null si elle n'est pas valable. */
export function prepareSiteTextListChange(
  body: unknown,
): SiteTextListChange | null {
  if (!body || typeof body !== "object") return null;
  const { listId, items } = body as { listId?: unknown; items?: unknown };
  if (typeof listId !== "string") return null;
  const cleaned = cleanListItems(listId, items);
  if (!cleaned) return null;
  return {
    listId,
    items: sameListItems(cleaned, defaultListItems(listId)) ? null : cleaned,
  };
}

/**
 * Enregistre une liste, puis efface les textes des éléments ajoutés qui
 * n'en font plus partie.
 */
export async function saveSiteTextListChange(
  change: SiteTextListChange,
  email: string,
): Promise<void> {
  const supabase = getSupabase();
  const { error } =
    change.items === null
      ? await supabase
          .from("site_text_lists")
          .delete()
          .eq("list_id", change.listId)
      : await supabase.from("site_text_lists").upsert({
          list_id: change.listId,
          items: change.items,
          updated_at: new Date().toISOString(),
          updated_by: email,
        });
  if (error) throw error;

  const kept = new Set((change.items ?? []).map((item) => item.id));
  const { data, error: readError } = await supabase
    .from("site_texts")
    .select("key")
    .like("key", `list.${change.listId}.%`);
  if (readError) throw readError;
  const removed = (data ?? [])
    .map((row) => row.key as string)
    .filter((key) => {
      const parsed = parseAddedItemKey(key);
      return parsed?.listId === change.listId && !kept.has(parsed.itemId);
    });
  if (removed.length) {
    const { error: deleteError } = await supabase
      .from("site_texts")
      .delete()
      .in("key", [...new Set(removed)]);
    if (deleteError) throw deleteError;
  }
}

export type SiteTextChange = {
  key: string;
  /** null : revenir au texte d'origine */
  values: Record<SiteTextLocale, string | null>;
};

/**
 * Vérifie une modification envoyée par la fenêtre de modification.
 * Un texte vide ou identique à l'original veut dire « texte d'origine ».
 * Renvoie null si la demande n'est pas valable.
 */
export function prepareSiteTextChange(
  files: LocaleFiles,
  body: unknown,
): SiteTextChange | null {
  if (!body || typeof body !== "object") return null;
  const { key } = body as { key?: unknown };
  if (typeof key !== "string" || originalText(files, key, "fr") === null) {
    return null;
  }

  const values = { fr: null, en: null } as SiteTextChange["values"];
  for (const locale of SITE_TEXT_LOCALES) {
    const cleaned = cleanSiteText((body as Record<string, unknown>)[locale]);
    if (!cleaned.ok) return null;
    const original = originalText(files, key, locale);
    values[locale] =
      cleaned.text === "" || cleaned.text === original ? null : cleaned.text;
  }
  return { key, values };
}

export async function saveSiteTextChange(
  change: SiteTextChange,
  email: string,
): Promise<void> {
  const supabase = getSupabase();
  for (const locale of SITE_TEXT_LOCALES) {
    const value = change.values[locale];
    const { error } =
      value === null
        ? await supabase
            .from("site_texts")
            .delete()
            .eq("key", change.key)
            .eq("locale", locale)
        : await supabase.from("site_texts").upsert({
            key: change.key,
            locale,
            value,
            updated_at: new Date().toISOString(),
            updated_by: email,
          });
    if (error) throw error;
  }
}
