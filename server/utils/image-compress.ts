/**
 * Image compression utility using Sharp
 * Converts to WebP and resizes for optimal web delivery
 */

import sharp from "sharp";
import { getSupabase } from "~/server/utils/supabase";
import {
  IMAGE_VARIANT_WIDTHS,
  variantPath,
} from "~/utils/image-variants";

interface CompressResult {
  data: Buffer;
  mimeType: string;
  ext: string;
}

/**
 * Turn a logo (PNG, JPG, WebP or SVG) into a transparent PNG.
 *
 * PNG rather than WebP : the logo also goes into emails, and Outlook
 * desktop shows no WebP. An SVG is rasterized : the stored file is a plain
 * image, so no script embedded in the SVG can ever run on the site.
 */
export async function rasterizeLogo(
  input: Buffer,
  isSvg: boolean,
  maxWidth = 512
): Promise<CompressResult> {
  let density: number | undefined;
  if (isSvg) {
    // Render the vector at the target width instead of upscaling pixels.
    const { width } = await sharp(input).metadata();
    density = Math.min(2400, Math.max(72, (72 * maxWidth) / (width || 72)));
  }

  const data = await sharp(input, density ? { density } : undefined)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toBuffer();

  return { data, mimeType: "image/png", ext: "png" };
}

/**
 * Compress and convert an image to WebP
 * - Gallery images: max 1920px wide
 * - Cover images: max 1200px wide
 */
export async function compressImage(
  input: Buffer,
  options?: { maxWidth?: number; quality?: number }
): Promise<CompressResult> {
  const maxWidth = options?.maxWidth ?? 1920;
  const quality = options?.quality ?? 80;

  const data = await sharp(input)
    .rotate() // auto-rotate based on EXIF
    .resize({
      width: maxWidth,
      withoutEnlargement: true,
    })
    .webp({ quality })
    .toBuffer();

  return {
    data,
    mimeType: "image/webp",
    ext: "webp",
  };
}

/**
 * Range à côté d'une photo ses copies réduites (voir
 * utils/image-variants.ts). Une copie qui échoue n'empêche pas l'envoi :
 * le proxy /api/storage sert alors la photo d'origine à sa place.
 */
export async function uploadImageVariants(
  bucket: string,
  path: string,
  input: Buffer
): Promise<void> {
  await Promise.all(
    IMAGE_VARIANT_WIDTHS.map(async (width) => {
      try {
        const data = await sharp(input)
          .resize({ width, withoutEnlargement: true })
          .webp({ quality: 75 })
          .toBuffer();
        const { error } = await getSupabase()
          .storage.from(bucket)
          .upload(variantPath(path, width), data, {
            contentType: "image/webp",
            upsert: true,
          });
        if (error) throw new Error(error.message);
      } catch (err: any) {
        console.error(`Variant ${width}px failed for ${path}:`, err?.message);
      }
    })
  );
}
