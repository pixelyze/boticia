/**
 * Mode modification des textes : textes et listes modifiés (à jour, sans
 * le cache des pages) et textes d'origine, pour « Revenir au texte
 * d'origine ».
 */
import {
  editableOriginals,
  loadLocaleFiles,
  loadSiteTextLists,
  loadSiteTexts,
} from "~/server/utils/site-texts";

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);

  try {
    return {
      overrides: await loadSiteTexts(),
      originals: editableOriginals(await loadLocaleFiles()),
      lists: await loadSiteTextLists(),
    };
  } catch (err) {
    console.error("Error loading site texts:", err);
    throw createError({ statusCode: 500, message: "Site texts unavailable" });
  }
});
