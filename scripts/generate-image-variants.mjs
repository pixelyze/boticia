// DEV-ONLY — crée les copies réduites (-w640.webp, -w1280.webp) des
// photos envoyées avant leur mise en place : galeries et photothèque
// (table gallery_images, bucket « galleries ») et photos du site
// (dossier « photos/ » du bucket « logos »).
//
// Les photos d'origine ne sont jamais modifiées : le script ajoute
// seulement les copies manquantes.
//
// Usage :
//   node --env-file=<fichier env> scripts/generate-image-variants.mjs --dry-run
//   node --env-file=<fichier env> scripts/generate-image-variants.mjs
// Variables lues : SUPABASE_URL et SUPABASE_SERVICE_KEY.
// Sans --dry-run sur la prod, le script écrit dans le stockage de la prod
// (partagé avec la démo) : à lancer seulement après accord.

import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

// Mêmes réglages que utils/image-variants.ts et server/utils/image-compress.ts
const WIDTHS = [640, 1280];
const QUALITY = 75;
const VARIANT_SUFFIX = /-w\d+\.webp$/;

const URL = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_KEY;
const DRY_RUN = process.argv.includes("--dry-run");

if (!URL || !KEY) {
  console.error("SUPABASE_URL ou SUPABASE_SERVICE_KEY manquant.");
  process.exit(1);
}

const supabase = createClient(URL, KEY, { auth: { persistSession: false } });
const target = URL.includes("127.0.0.1") || URL.includes("localhost")
  ? "base locale"
  : "PROD";
console.log(`Cible : ${target}${DRY_RUN ? " (essai, aucune écriture)" : ""}`);

const variantPath = (path, width) =>
  path.replace(/\.webp$/, `-w${width}.webp`);

// Noms déjà présents dans un dossier, pour ne pas refaire une copie.
const folderCache = new Map();
async function existingNames(bucket, folder) {
  const cacheKey = `${bucket}/${folder}`;
  if (folderCache.has(cacheKey)) return folderCache.get(cacheKey);
  const names = new Set();
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list(folder, { limit: 1000, offset });
    if (error) throw new Error(`Liste ${cacheKey} : ${error.message}`);
    for (const f of data) names.add(f.name);
    if (data.length < 1000) break;
  }
  folderCache.set(cacheKey, names);
  return names;
}

async function photosToProcess() {
  const photos = [];

  const { data: rows, error } = await supabase
    .from("gallery_images")
    .select("storage_path");
  if (error) throw new Error(`gallery_images : ${error.message}`);
  for (const row of rows) {
    if (row.storage_path?.endsWith(".webp")) {
      photos.push({ bucket: "galleries", path: row.storage_path });
    }
  }

  for (const name of await existingNames("logos", "photos")) {
    if (name.endsWith(".webp") && !VARIANT_SUFFIX.test(name)) {
      photos.push({ bucket: "logos", path: `photos/${name}` });
    }
  }

  return photos;
}

let created = 0;
let skipped = 0;
let failed = 0;

for (const { bucket, path } of await photosToProcess()) {
  const slash = path.lastIndexOf("/");
  const folder = slash === -1 ? "" : path.slice(0, slash);
  const names = await existingNames(bucket, folder);
  const missing = WIDTHS.filter(
    (w) => !names.has(variantPath(path, w).slice(slash + 1))
  );
  if (missing.length === 0) {
    skipped++;
    continue;
  }
  if (DRY_RUN) {
    console.log(`À créer : ${bucket}/${path} → ${missing.join(", ")} px`);
    created += missing.length;
    continue;
  }

  try {
    const { data: blob, error } = await supabase.storage
      .from(bucket)
      .download(path);
    if (error) throw new Error(error.message);
    const input = Buffer.from(await blob.arrayBuffer());

    for (const width of missing) {
      const data = await sharp(input)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: QUALITY })
        .toBuffer();
      const { error: upErr } = await supabase.storage
        .from(bucket)
        .upload(variantPath(path, width), data, {
          contentType: "image/webp",
          upsert: true,
        });
      if (upErr) throw new Error(upErr.message);
      created++;
    }
    console.log(`OK : ${bucket}/${path}`);
  } catch (err) {
    failed++;
    console.error(`Échec : ${bucket}/${path} : ${err.message}`);
  }
}

console.log(
  `${DRY_RUN ? "Copies à créer" : "Copies créées"} : ${created}. ` +
    `Photos déjà complètes : ${skipped}. Échecs : ${failed}.`
);
process.exit(failed > 0 ? 1 : 0);
