/**
 * Adresse /api/ inconnue : 404 tout de suite.
 * Sans cette route, la demande lance le rendu complet de Nuxt pour répondre
 * « introuvable », ce qui coûte du temps de calcul sur Vercel (vieil onglet
 * ouvert, robots…).
 */
import { defineEventHandler, setResponseStatus } from "h3";

// PUBLIC: réponse vide de toute donnée
export default defineEventHandler((event) => {
  setResponseStatus(event, 404);
  return { error: true, statusCode: 404 };
});
