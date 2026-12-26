#!/usr/bin/env node
/**
 * Diff and upload exported Verner notes (`dist-notes/`) to Cloudflare R2.
 *
 *   node scripts/upload-notes-r2.mjs --dry-run
 *   node scripts/upload-notes-r2.mjs
 *   node scripts/upload-notes-r2.mjs --dir dist-notes --prev-manifest prev.json
 *   node scripts/upload-notes-r2.mjs --force
 *
 * Required environment variables (never hardcoded or committed):
 *   R2_ACCOUNT_ID          Cloudflare account ID
 *   R2_BUCKET              R2 bucket name
 *   R2_ACCESS_KEY_ID       R2 S3-compatible access key ID
 *   R2_SECRET_ACCESS_KEY   R2 S3-compatible secret access key
 *
 * Optional environment variables:
 *   R2_NOTES_PREFIX        Key prefix inside the bucket (default: "")
 *   NOTES_CDN_BASE_URL     Custom CDN domain for verification hints
 *
 * Upload contract:
 *   1. Diff content hashes (`version`) against the previous manifest.json
 *      (from --prev-manifest or fetched from R2).
 *   2. Upload ONLY new or modified hashed chapter JSON and .webp files with:
 *        Cache-Control: public, max-age=31536000, immutable
 *   3. Strictly AFTER all referenced files succeed, upload manifest.json with:
 *        Cache-Control: public, max-age=300, s-maxage=600, stale-while-revalidate=86400, stale-if-error=604800
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { S3Client, GetObjectCommand, PutObjectCommand } = require("@aws-sdk/client-s3");

const IMMUTABLE_CACHE_CONTROL = "public, max-age=31536000, immutable";
const MANIFEST_CACHE_CONTROL =
  "public, max-age=300, s-maxage=600, stale-while-revalidate=86400, stale-if-error=604800";

const CONCURRENCY = 8;
const MAX_RETRIES = 3;

function parseArg(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
}

const dryRun = process.argv.includes("--dry-run");
const force = process.argv.includes("--force");
const dir = resolve(process.cwd(), parseArg("--dir", "dist-notes"));
const prevManifestArg = parseArg("--prev-manifest", null);
const prefix = (process.env.R2_NOTES_PREFIX || "").replace(/^\/+|\/+$/g, "");
const keyFor = (relPath) => (prefix ? `${prefix}/${relPath}` : relPath).replace(/\\/g, "/");

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

function contentTypeFor(relPath) {
  if (relPath.endsWith(".json")) return "application/json; charset=utf-8";
  if (relPath.endsWith(".webp")) return "image/webp";
  return "application/octet-stream";
}

async function readBodyToString(body) {
  if (!body) return "";
  if (typeof body.transformToString === "function") return body.transformToString();
  const chunks = [];
  for await (const chunk of body) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf-8");
}

function isNotFound(err) {
  const name = err?.name || "";
  const code = err?.Code || err?.code || "";
  const status = err?.$metadata?.httpStatusCode;
  return name === "NoSuchKey" || code === "NoSuchKey" || status === 404;
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function uploadWithRetry(s3, bucket, key, body, contentType, cacheControl) {
  let lastErr;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      await s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
          CacheControl: cacheControl,
        }),
      );
      return;
    } catch (err) {
      lastErr = err;
      const delay = 400 * 2 ** attempt;
      if (attempt < MAX_RETRIES - 1) await sleep(delay);
    }
  }
  throw lastErr;
}

async function runPool(items, concurrency, worker) {
  let next = 0;
  const errors = [];
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (next < items.length) {
      const idx = next++;
      try {
        await worker(items[idx], idx);
      } catch (err) {
        errors.push({ item: items[idx], err });
      }
    }
  });
  await Promise.all(runners);
  return errors;
}

function buildDiff(localManifest, prevManifest, includeAll) {
  const prevChapters = new Map();
  for (const ch of prevManifest?.chapters ?? []) {
    prevChapters.set(ch.id, {
      path: ch.path,
      version: ch.version,
      nebPath: ch.nebPath,
      nebVersion: ch.nebVersion,
    });
  }
  const prevMediaPaths = new Map();
  for (const entry of Object.values(prevManifest?.media ?? {})) {
    if (entry?.path) prevMediaPaths.set(entry.path, entry.version);
  }

  const chapterUploads = [];
  let unchangedChapters = 0;
  for (const ch of localManifest.chapters ?? []) {
    const prev = prevChapters.get(ch.id);
    if (!includeAll && prev && prev.path === ch.path && prev.version === ch.version) {
      unchangedChapters++;
    } else {
      chapterUploads.push({ relPath: ch.path, kind: "chapter", byteSize: ch.byteSize || 0 });
    }
    if (ch.nebPath && ch.nebVersion) {
      if (!includeAll && prev && prev.nebPath === ch.nebPath && prev.nebVersion === ch.nebVersion) {
        unchangedChapters++;
      } else {
        chapterUploads.push({ relPath: ch.nebPath, kind: "neb", byteSize: ch.nebByteSize || 0 });
      }
    }
  }

  const mediaUploads = [];
  const seenMedia = new Set();
  let unchangedMedia = 0;
  for (const entry of Object.values(localManifest.media ?? {})) {
    if (!entry?.path || seenMedia.has(entry.path)) continue;
    seenMedia.add(entry.path);
    if (!includeAll && prevMediaPaths.get(entry.path) === entry.version) {
      unchangedMedia++;
      continue;
    }
    mediaUploads.push({ relPath: entry.path, kind: "media", byteSize: entry.byteSize || 0 });
  }

  return { chapterUploads, mediaUploads, unchangedChapters, unchangedMedia };
}

async function main() {
  const manifestPath = join(dir, "manifest.json");
  if (!existsSync(manifestPath)) {
    console.error(`[upload-notes-r2] Missing ${manifestPath}. Run "npm run notes:export" first.`);
    process.exit(1);
  }
  const manifestBuf = readFileSync(manifestPath);
  const localManifest = JSON.parse(manifestBuf.toString("utf-8"));

  const { R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
  const hasCreds = Boolean(R2_ACCOUNT_ID && R2_BUCKET && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY);

  let s3 = null;
  if (!dryRun || hasCreds) {
    if (!hasCreds) {
      console.error(
        "[upload-notes-r2] Missing required env vars: R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY",
      );
      process.exit(1);
    }
    s3 = new S3Client({
      region: "auto",
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      },
    });
  }

  // Load previous manifest for hash diffing
  let prevManifest = null;
  if (prevManifestArg) {
    const absPrev = resolve(process.cwd(), prevManifestArg);
    if (!existsSync(absPrev)) {
      console.error(`[upload-notes-r2] --prev-manifest not found: ${absPrev}`);
      process.exit(1);
    }
    prevManifest = JSON.parse(readFileSync(absPrev, "utf-8"));
    console.log(`[upload-notes-r2] Diffing against local manifest: ${prevManifestArg}`);
  } else if (s3 && !force) {
    const remoteKey = keyFor("manifest.json");
    try {
      const res = await s3.send(new GetObjectCommand({ Bucket: R2_BUCKET, Key: remoteKey }));
      const raw = await readBodyToString(res.Body);
      prevManifest = JSON.parse(raw);
      console.log(`[upload-notes-r2] Diffing against remote r2://${R2_BUCKET}/${remoteKey}`);
    } catch (err) {
      if (isNotFound(err)) {
        console.log("[upload-notes-r2] No remote manifest.json yet — uploading all files.");
      } else {
        throw err;
      }
    }
  } else if (dryRun) {
    console.log("[upload-notes-r2] Dry run without R2 credentials — assuming empty previous manifest.");
  }

  const { chapterUploads, mediaUploads, unchangedChapters, unchangedMedia } = buildDiff(
    localManifest,
    prevManifest,
    force,
  );
  const queue = [...mediaUploads, ...chapterUploads];
  const totalBytes = queue.reduce((n, item) => n + item.byteSize, 0);

  // Verify every queued file exists on disk before uploading anything
  for (const item of queue) {
    const abs = join(dir, item.relPath);
    if (!existsSync(abs)) {
      throw new Error(`Referenced file missing from ${dir}: ${item.relPath}`);
    }
  }

  console.log("────────────────────────────────────────────────────────");
  console.log(` Mode             : ${dryRun ? "DRY RUN" : "LIVE UPLOAD"}${force ? " (--force)" : ""}`);
  console.log(` Source dir       : ${dir}`);
  console.log(` Key prefix       : ${prefix || "(bucket root)"}`);
  console.log(` Chapters to push : ${chapterUploads.length} (unchanged: ${unchangedChapters})`);
  console.log(` Media to push    : ${mediaUploads.length} (unchanged: ${unchangedMedia})`);
  console.log(` Total asset size : ${formatBytes(totalBytes)}`);
  console.log(` Asset Cache-Ctrl : ${IMMUTABLE_CACHE_CONTROL}`);
  console.log(` Manifest CC      : ${MANIFEST_CACHE_CONTROL}`);
  console.log("────────────────────────────────────────────────────────");

  if (dryRun) {
    for (const item of queue.slice(0, 15)) {
      console.log(`  would upload [${item.kind}] ${keyFor(item.relPath)} (${formatBytes(item.byteSize)})`);
    }
    if (queue.length > 15) console.log(`  ... and ${queue.length - 15} more immutable asset(s)`);
    console.log(`  would upload [manifest] ${keyFor("manifest.json")} (${formatBytes(manifestBuf.byteLength)}) LAST`);
    return;
  }

  // Phase A: upload immutable content-hashed assets FIRST
  let uploadedCount = 0;
  const errors = await runPool(queue, CONCURRENCY, async (item) => {
    const body = readFileSync(join(dir, item.relPath));
    const key = keyFor(item.relPath);
    await uploadWithRetry(s3, R2_BUCKET, key, body, contentTypeFor(item.relPath), IMMUTABLE_CACHE_CONTROL);
    uploadedCount++;
    if (uploadedCount % 25 === 0 || uploadedCount === queue.length) {
      console.log(`[upload-notes-r2] Uploaded ${uploadedCount}/${queue.length} immutable assets...`);
    }
  });

  if (errors.length > 0) {
    console.error(`[upload-notes-r2] ABORTING before manifest.json — ${errors.length} asset upload(s) failed:`);
    for (const e of errors.slice(0, 10)) {
      console.error(`  - ${e.item.relPath}: ${e.err?.message || e.err}`);
    }
    process.exit(1);
  }

  // Phase B: upload manifest.json STRICTLY LAST
  const manifestKey = keyFor("manifest.json");
  await uploadWithRetry(
    s3,
    R2_BUCKET,
    manifestKey,
    manifestBuf,
    "application/json; charset=utf-8",
    MANIFEST_CACHE_CONTROL,
  );

  const cdnHint = process.env.NOTES_CDN_BASE_URL || "https://notes.harindrasah.com.np";
  console.log(
    `[upload-notes-r2] DONE: uploaded=${queue.length} (${formatBytes(totalBytes)}), skipped=${unchangedChapters + unchangedMedia}, manifest=${manifestKey}`,
  );
  console.log(`[upload-notes-r2] Verify at: ${cdnHint.replace(/\/+$/, "")}/manifest.json`);
}

main().catch((err) => {
  console.error("[upload-notes-r2] FAILED:", err?.message || err);
  process.exit(1);
});
