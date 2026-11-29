/**
 * Upload the compressed Colour Board PDF sheets (media/coloring/new-sheets/*.webp)
 * to the public Supabase bucket `colour-board`, then verify every public URL (HTTP 200 + CORS).
 * Merges results into media/coloring/supabase-upload-manifest.json.
 *
 *   node scripts/upload-colour-board-new-sheets.mjs
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync, readdirSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";

const ROOT = resolve(process.cwd());
const DIR = resolve(ROOT, "media", "coloring", "new-sheets");
const BUCKET = "colour-board";

function loadEnvLocal() {
  const envPath = resolve(ROOT, ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq <= 0) continue;
    const k = t.slice(0, eq).trim();
    const v = t.slice(eq + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!(k in process.env)) process.env[k] = v;
  }
}
loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

const files = readdirSync(DIR).filter((f) => f.endsWith(".webp")).sort();
console.log(`Uploading ${files.length} sheets to bucket "${BUCKET}"`);

const manifestPath = resolve(ROOT, "media", "coloring", "supabase-upload-manifest.json");
const manifestJson = JSON.parse(readFileSync(manifestPath, "utf8"));
manifestJson.files = manifestJson.files ?? {};

let ok = 0;
let fail = 0;
const urls = {};
for (const file of files) {
  try {
    const body = readFileSync(join(DIR, file));
    const { error } = await supabase.storage.from(BUCKET).upload(file, body, {
      contentType: "image/webp",
      upsert: true,
      cacheControl: "31536000",
    });
    if (error) throw error;
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(file);
    urls[file] = data.publicUrl;
    manifestJson.files[file] = data.publicUrl;
    ok++;
    console.log(`OK ${ok}/${files.length} ${file}`);
  } catch (e) {
    fail++;
    console.error("FAIL", file, e.message ?? e);
  }
}

// Verify live public URLs
let live = 0;
const bad = [];
await Promise.all(
  Object.entries(urls).map(async ([file, u]) => {
    const res = await fetch(`${u}?v=verify`, {
      method: "HEAD",
      headers: { Origin: "https://growvajuniorapp.netlify.app" },
    });
    const acao = res.headers.get("access-control-allow-origin");
    const ct = res.headers.get("content-type");
    if (res.status === 200 && acao === "*" && ct?.includes("image/webp")) live++;
    else bad.push({ file, status: res.status, acao, ct });
  }),
);

manifestJson.uploaded_at = new Date().toISOString();
manifestJson.ok = Object.keys(manifestJson.files).length;
writeFileSync(manifestPath, JSON.stringify(manifestJson, null, 2));
writeFileSync(
  resolve(ROOT, "media", "coloring", "new-sheets-urls.json"),
  JSON.stringify(urls, null, 2),
);

console.log(`UPLOADED ok=${ok} fail=${fail}`);
console.log(`VERIFIED_LIVE: ${live}/${files.length}`, bad.length ? bad : "ALL_OK_WITH_CORS_AND_WEBP");
if (fail || bad.length) process.exit(1);
