/**
 * Dit à Vercel de garder la copie d'une page publique (10 minutes).
 * Jamais une page en erreur, ni une page dont les données ont échoué.
 */
import { PAGE_CACHE_SECONDS } from "~/server/utils/page-cache";

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("render:response", (response, { event }) => {
    if (!event.context.cacheablePage || event.context.pageDataFailed) return;
    const status = response.statusCode ?? getResponseStatus(event);
    if (status !== 200) return;
    // Vercel ne garde jamais une réponse qui pose un cookie
    removeResponseHeader(event, "set-cookie");
    setResponseHeader(
      event,
      "Vercel-CDN-Cache-Control",
      `max-age=${PAGE_CACHE_SECONDS}`,
    );
  });
});
