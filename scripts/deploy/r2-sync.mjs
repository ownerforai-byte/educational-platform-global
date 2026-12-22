#!/usr/bin/env node
/**
 * Upload public curriculum manifests / media to the Cloudflare R2 CDN bucket
 * (architecture phase 7). Uses the S3-compatible API with the existing
 * R2_* backend env vars.
 *
 *   node scripts/deploy/r2-sync.mjs <localDir> <keyPrefix> [--apply]
 *   e.g. node scripts/deploy/r2-sync.mjs frontend/public/data data --apply
 *
 * Dry run by default (lists what would upload). Uploads only files whose
 * size+md5 differ from the object already in R2 (ETag compare).
 * JSON gets a short edge TTL; everything else is cached for a day.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative, extname, resolve } from "node:path";
import { createRequire } from "node:module";
import dotenv from "dotenv";

dotenv.config({ path: resolve("backend/.env") });
const require = createRequire(resolve("backend/package.json"));
const { S3Client, PutObjectCommand, HeadObjectCommand } = require("@aws-sdk/client-s3");

const [dir, prefix = "", ...rest] = process.argv.slice(2);
const apply = rest.includes("--apply");
if (!dir) {
  console.error("usage: r2-sync.mjs <localDir> <keyPrefix> [--apply]");
  process.exit(1);
}
const { R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
if (!R2_ACCOUNT_ID || !R2_BUCKET || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
  console.error("R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY must be set (backend/.env).");
  process.exit(1);
}

const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});

const TYPES = {
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".html": "text/html; charset=utf-8",
};

function* walk(root) {
  for (const name of readdirSync(root)) {
    const p = join(root, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

let uploaded = 0;
let unchanged = 0;
for (const file of walk(resolve(dir))) {
  const key = [prefix, relative(resolve(dir), file).split("\\").join("/")].filter(Boolean).join("/");
  const body = readFileSync(file);
  const md5 = createHash("md5").update(body).digest("hex");
  try {
    const head = await s3.send(new HeadObjectCommand({ Bucket: R2_BUCKET, Key: key }));
    if (head.ETag?.replaceAll('"', "") === md5) {
      unchanged++;
      continue;
    }
  } catch {
    /* not found → upload */
  }
  const ext = extname(file).toLowerCase();
  if (apply) {
    await s3.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET,
        Key: key,
        Body: body,
        ContentType: TYPES[ext] ?? "application/octet-stream",
        CacheControl: ext === ".json" ? "public, max-age=300, stale-while-revalidate=86400" : "public, max-age=86400",
      }),
    );
  }
  uploaded++;
  console.log(`${apply ? "↑" : "would upload"} ${key}`);
}
console.log(`[r2-sync] ${apply ? "uploaded" : "to upload"}=${uploaded} unchanged=${unchanged}${apply ? "" : " (dry run; add --apply)"}`);
