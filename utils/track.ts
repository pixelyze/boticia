/**
 * Umami : envoie un événement (best-effort, ne bloque ni ne plante jamais).
 *
 * On passe par umami.track() plutôt que par l'attribut data-umami-event :
 * sur un lien interne, le script Umami bloque le clic puis recharge toute
 * la page (location.href), ce qui casse la navigation Nuxt.
 * Umami enregistre l'adresse de la page avec chaque événement.
 */
export function trackEvent(
  name: string,
  data?: Record<string, string | number>
): void {
  if (import.meta.server) return;
  try {
    (window as any).umami?.track?.(name, data);
  } catch {
    // Les statistiques ne doivent jamais gêner la visite
  }
}
