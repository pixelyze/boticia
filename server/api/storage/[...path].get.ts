// PUBLIC: proxy to public storage buckets only
import { isVariantPath, originalPathOf } from "~/utils/image-variants";

export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, "path") || "";
  const supabaseUrl =
    process.env.SUPABASE_URL || "http://127.0.0.1:54321";

  let response = await fetch(`${supabaseUrl}/storage/v1/${path}`);

  // Copie réduite pas encore créée (photo envoyée avant les copies) :
  // on sert la photo d'origine, avec un cache court pour que la copie
  // prenne le relais une fois créée.
  let isFallback = false;
  if (!response.ok && isVariantPath(path)) {
    response = await fetch(
      `${supabaseUrl}/storage/v1/${originalPathOf(path)}`
    );
    isFallback = true;
  }

  if (!response.ok) {
    throw createError({
      statusCode: response.status,
      statusMessage: response.statusText,
    });
  }

  const contentType = response.headers.get("content-type");
  if (contentType) {
    setResponseHeader(event, "content-type", contentType);
  }

  setResponseHeader(
    event,
    "cache-control",
    isFallback ? "public, max-age=3600" : "public, max-age=31536000"
  );

  return response.body;
});
