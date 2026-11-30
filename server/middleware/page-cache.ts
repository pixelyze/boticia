/**
 * Pages publiques mises en cache : la page est fabriquée sans cookie ni
 * identifiant, la même pour tous. Le navigateur, lui, garde ses cookies :
 * une personne connectée le reste.
 */
import { isCacheablePage } from "~/server/utils/page-cache";

export default defineEventHandler((event) => {
  if (!isCacheablePage(event.method, event.path)) return;
  event.context.cacheablePage = true;
  delete event.node.req.headers.cookie;
  delete event.node.req.headers.authorization;
});
