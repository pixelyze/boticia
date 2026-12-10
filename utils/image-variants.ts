/**
 * Versions réduites des photos (galeries, photothèque, photos du site).
 *
 * À chaque envoi, le serveur range à côté de la photo 2 copies plus
 * petites : « photo-w640.webp » et « photo-w1280.webp ». Les pages les
 * proposent au navigateur (srcset), qui choisit la plus petite qui suffit
 * à l'écran. Exemple : une vignette de 120 px sur un téléphone charge la
 * copie de 640 px (~60 Ko) au lieu de la photo entière (~1 Mo).
 *
 * Partagé par les pages et le serveur (import explicite côté serveur).
 */

export const IMAGE_VARIANT_WIDTHS = [640, 1280] as const;

// Largeur annoncée pour la photo d'origine : le serveur la limite à
// 1920 px de large (server/utils/image-compress.ts).
const ORIGINAL_WIDTH = 1920;

const VARIANT_SUFFIX = /-w\d+\.webp$/;

// Seules les photos envoyées par le tableau de bord ont des copies :
// galeries et photothèque (bucket « galleries »), photos du site
// (dossier « photos/ » du bucket « logos »).
const VARIANT_SOURCES = [
  "/api/storage/object/public/galleries/",
  "/api/storage/object/public/logos/photos/",
];

/** Chemin d'une copie : « a/b.webp » → « a/b-w640.webp ». */
export function variantPath(path: string, width: number): string {
  return path.replace(/\.webp$/, `-w${width}.webp`);
}

/** Vrai pour le chemin d'une copie réduite. */
export function isVariantPath(path: string): boolean {
  return VARIANT_SUFFIX.test(path);
}

/** Chemin de la photo d'origine : « a/b-w640.webp » → « a/b.webp ». */
export function originalPathOf(path: string): string {
  return path.replace(VARIANT_SUFFIX, ".webp");
}

/** Chemins des copies d'une photo, pour les supprimer avec elle. */
export function variantPathsOf(path: string): string[] {
  if (!path.endsWith(".webp") || isVariantPath(path)) return [];
  return IMAGE_VARIANT_WIDTHS.map((width) => variantPath(path, width));
}

/**
 * Valeur de l'attribut srcset pour une photo, ou undefined si elle n'a
 * pas de copies (photo par défaut, image du dossier public…).
 */
export function imageSrcset(url?: string | null): string | undefined {
  if (!url || !url.endsWith(".webp") || isVariantPath(url)) return undefined;
  if (!VARIANT_SOURCES.some((source) => url.startsWith(source))) {
    return undefined;
  }
  return [
    ...IMAGE_VARIANT_WIDTHS.map((width) => `${variantPath(url, width)} ${width}w`),
    `${url} ${ORIGINAL_WIDTH}w`,
  ].join(", ");
}
