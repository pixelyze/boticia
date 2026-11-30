/**
 * Cache des pages publiques sur le réseau de Vercel.
 *
 * Seules les pages de cette liste sont gardées, sans paramètre dans
 * l'adresse. Elles sont fabriquées sans aucun cookie (voir
 * server/middleware/page-cache.ts) : une copie ne peut donc contenir aucune
 * donnée d'une personne connectée.
 */

import { localizedPath } from "./localized-paths";

export const PAGE_CACHE_SECONDS = 600;

const LOCALES = ["fr", "en", "ja"];

// /devis n'y est pas : c'est un formulaire
const PUBLIC_PAGES = [
  "/",
  "/mariages",
  "/evenements",
  "/ateliers",
  "/creations",
  "/studio",
  "/faq",
  "/legal",
];

const CACHEABLE = new Set(
  LOCALES.flatMap((locale) =>
    PUBLIC_PAGES.map((page) => localizedPath(locale, page)),
  ),
);

export function isCacheablePage(method: string, url: string): boolean {
  if (method !== "GET" && method !== "HEAD") return false;
  return CACHEABLE.has(url);
}
