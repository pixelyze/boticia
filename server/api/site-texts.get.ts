/**
 * Textes et listes du site modifiés par Laëtitia, lus à chaque page
 * publique.
 * Une erreur de lecture fait échouer la donnée : la page n'est alors pas
 * gardée en cache (voir plugins/page-cache.server.ts).
 */
import {
  loadSiteTextLists,
  loadSiteTexts,
} from "~/server/utils/site-texts";

// PUBLIC: textes déjà visibles sur le site, aucune donnée personnelle
export default defineEventHandler(async () => {
  try {
    const [texts, lists] = await Promise.all([
      loadSiteTexts(),
      loadSiteTextLists(),
    ]);
    return { ...texts, lists };
  } catch (err) {
    console.error("Error loading site texts:", err);
    throw createError({ statusCode: 500, message: "Site texts unavailable" });
  }
});
