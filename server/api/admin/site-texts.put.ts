/**
 * Enregistre un texte du site, en français et en anglais. Un texte vide
 * ou identique à l'original revient au texte d'origine.
 */
import {
  loadLocaleFiles,
  prepareSiteTextChange,
  saveSiteTextChange,
} from "~/server/utils/site-texts";

export default defineEventHandler(async (event) => {
  const email = await requireAdminSession(event);

  const change = prepareSiteTextChange(
    await loadLocaleFiles(),
    await readBody(event),
  );
  if (!change) {
    throw createError({ statusCode: 400, message: "Invalid site text" });
  }

  try {
    await saveSiteTextChange(change, email);
  } catch (err) {
    console.error("Error saving site text:", err);
    throw createError({ statusCode: 500, message: "Site text not saved" });
  }

  return change;
});
