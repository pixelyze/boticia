/**
 * PATCH /api/admin/photos/:id
 * Admin — Modifie l'alternative, la légende, le type ou la collection d'une photo
 */

import { requireAdmin } from "~/server/utils/serverAuth";
import { updateGalleryImage } from "~/server/utils/galleries";
import {
  cleanCollection,
  isPhotoType,
} from "~/server/utils/photo-placements";
import { ALT_LOCALES, ALT_MAX } from "~/utils/photo-alt";

const CAPTION_MAX = 200;

export default defineEventHandler(async (event) => {
  await requireAdmin(event);

  const id = getRouterParam(event, "id");
  if (!id) {
    throw createError({ statusCode: 400, message: "Photo ID is required" });
  }

  const body = await readBody(event);
  const update: Record<string, any> = {};

  if ("caption" in body) {
    const caption = typeof body.caption === "string" ? body.caption.trim() : "";
    if (caption.length > CAPTION_MAX) {
      throw createError({ statusCode: 400, message: "Caption too long" });
    }
    update.caption = caption || null;
  }

  if ("caption_en" in body) {
    const captionEn =
      typeof body.caption_en === "string" ? body.caption_en.trim() : "";
    if (captionEn.length > CAPTION_MAX) {
      throw createError({ statusCode: 400, message: "Caption too long" });
    }
    update.caption_en = captionEn || null;
  }

  for (const locale of ALT_LOCALES) {
    const key = `alt_${locale}`;
    if (!(key in body)) continue;
    const alt = typeof body[key] === "string" ? body[key].trim() : "";
    if (alt.length > ALT_MAX) {
      throw createError({ statusCode: 400, message: "Alternative too long" });
    }
    update[key] = alt || null;
  }

  if ("photo_type" in body) {
    if (body.photo_type !== null && !isPhotoType(body.photo_type)) {
      throw createError({ statusCode: 400, message: "Invalid photo type" });
    }
    update.photo_type = body.photo_type;
  }

  if ("collection" in body) {
    update.collection = cleanCollection(body.collection);
  }

  const image = await updateGalleryImage(id, update);
  if (!image) {
    throw createError({ statusCode: 500, message: "Failed to update photo" });
  }

  return { success: true, data: image };
});
