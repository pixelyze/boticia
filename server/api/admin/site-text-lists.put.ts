/**
 * Enregistre une liste d'une page publique : ses éléments dans l'ordre,
 * avec leur icône. Une liste identique à celle d'origine revient à
 * l'origine. Les textes des éléments retirés sont effacés.
 */
import {
  prepareSiteTextListChange,
  saveSiteTextListChange,
} from "~/server/utils/site-texts";

export default defineEventHandler(async (event) => {
  const email = await requireAdminSession(event);

  const change = prepareSiteTextListChange(await readBody(event));
  if (!change) {
    throw createError({ statusCode: 400, message: "Invalid site text list" });
  }

  try {
    await saveSiteTextListChange(change, email);
  } catch (err) {
    console.error("Error saving site text list:", err);
    throw createError({ statusCode: 500, message: "Site text list not saved" });
  }

  return change;
});
