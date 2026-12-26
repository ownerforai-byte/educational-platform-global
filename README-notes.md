# Verner Study Notes Delivery — Cloudflare R2 + CDN + Offline SWR

Verner delivers Class 6–12 study notes and compressed WebP diagrams from **Cloudflare R2** behind a custom **Cloudflare CDN** domain (`NOTES_CDN_BASE_URL`). App binaries (APK/AAB and Next.js standalone build) no longer bundle raw note bodies or note images.

All existing **Firebase services** (Auth, Firestore, FCM, App Check, Crashlytics, Analytics, Cloud Functions) remain untouched.

## Architecture

```text
content/notes/** + content/visuals/figures/**
        │
        ▼  node scripts/export-notes.mjs
dist-notes/
  ├── manifest.json                                       (short TTL + SWR + stale-if-error)
  ├── notes/class-{grade}/{subject}/{chapter}.v-{hash}.json   (immutable 1y)
  └── media/class-{grade}/{subject}/{name}.v-{hash}.webp      (immutable 1y, max 1200px, q75)
        │
        ▼  node scripts/upload-notes-r2.mjs
Cloudflare R2 Bucket  ──►  Custom Domain (NOTES_CDN_BASE_URL)  ──►  Cloudflare Edge Cache
        │
        ▼  SWR + ETag revalidation
Web (IndexedDB) & Android (filesDir/notes_cache + WebView bridge)
  • Chapters: kept cached indefinitely until cleared or updated by manifest hash
  • WebP media: LRU capped at 50 MB default
```

## Single CDN Domain Constant

- **Web / shared TS**: `NOTES_CDN_BASE_URL` in [`packages/shared/src/constants/notes-cdn.ts`](packages/shared/src/constants/notes-cdn.ts) (overridable via `NEXT_PUBLIC_NOTES_CDN_BASE_URL`, default `https://notes.harindrasah.com.np`).
- **Android**: `BuildConfig.NOTES_CDN_BASE_URL` in [`android-native/app/build.gradle.kts`](android-native/app/build.gradle.kts) (overridable via `local.properties` `rn.notesCdnBaseUrl` or env `NOTES_CDN_BASE_URL`).

## 1. Export Notes Locally

```bash
npm run notes:export
# or with custom output dir:
node scripts/export-notes.mjs --out dist-notes
```

This script:
- Splits notes into one minified JSON file per chapter at `dist-notes/notes/class-{grade}/{subject}/{chapter-slug}.v-{hash}.json` (8-char SHA-256 hash).
- Extracts any inline base64 images and converts local note plate images to `.webp` (max width 1200px, quality 75) at `dist-notes/media/class-{grade}/{subject}/{name}.v-{hash}.webp`.
- Fails if any `data:image/` URI remains in exported JSONs.
- Emits `dist-notes/manifest.json` (`schemaVersion`, `generatedAt`, `chapters`, `media`, `nebClass11Plans`).
- Prints raw, gzip, and brotli sizes, file counts, largest chapter, and warns on any chapter JSON exceeding **100 KB**.

## 2. Cloudflare R2 & CDN Setup

### A. Create the R2 Bucket & Custom Domain
1. In **Cloudflare Dashboard → R2 → Create bucket**, create a bucket (e.g., `rn-curriculum-assets`, APAC location hint).
2. In **Bucket → Settings → Custom Domains**, attach `notes.harindrasah.com.np` (or your chosen `NOTES_CDN_BASE_URL` hostname).
3. In **Bucket → Settings → CORS Policy**, add:

```json
[
  {
    "AllowedOrigins": [
      "https://harindrasah.com.np",
      "https://www.harindrasah.com.np",
      "http://localhost:5173"
    ],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["If-None-Match", "If-Modified-Since", "Content-Type"],
    "ExposeHeaders": ["ETag", "Content-Length", "Cache-Control"],
    "MaxAgeSeconds": 86400
  }
]
```

### B. Single Cloudflare Cache Rule (`NOTES_CDN_BASE_URL/*`)
In **Cloudflare Dashboard → Caching → Cache Rules → Create rule** (also codified in [`infra/cloudflare/main.tf`](infra/cloudflare/main.tf)):

- **Rule name**: `Study notes R2 CDN`
- **Match expression**: `(http.host eq "notes.harindrasah.com.np")` *(matches `NOTES_CDN_BASE_URL/*`)*
- **Cache eligibility**: **Eligible for cache**
- **Edge TTL**: **Respect origin Cache-Control headers**
- **Browser TTL**: **Respect origin Cache-Control headers**
- **Serve stale content while revalidating**: **Enabled**

Origin headers applied by `scripts/upload-notes-r2.mjs`:
- Hashed chapter `.json` and `.webp` files:
  `Cache-Control: public, max-age=31536000, immutable`
- `manifest.json` (uploaded strictly **last**, after every referenced file exists in R2):
  `Cache-Control: public, max-age=300, s-maxage=600, stale-while-revalidate=86400, stale-if-error=604800`

### C. Compression (Brotli & Gzip)
In **Cloudflare Dashboard → Speed → Optimization → Content Optimization**:
- Enable **Brotli** (Cloudflare automatically serves Brotli/Gzip based on `Accept-Encoding` for `application/json` responses, including chapter JSONs and `manifest.json`).

## 3. Upload to Cloudflare R2

Create an R2 API token with **Object Read & Write** permission scoped to the notes bucket. Supply credentials strictly via environment variables (never commit `.env` files or keys):

```bash
export R2_ACCOUNT_ID="<your-account-id>"
export R2_BUCKET="<your-bucket-name>"
export R2_ACCESS_KEY_ID="<your-access-key-id>"
export R2_SECRET_ACCESS_KEY="<your-secret-access-key>"
# Optional:
export R2_NOTES_PREFIX=""
export NOTES_CDN_BASE_URL="https://notes.harindrasah.com.np"

# 1. Preview diff without uploading
node scripts/upload-notes-r2.mjs --dry-run

# 2. Upload only new/modified hashed assets, then manifest.json last
npm run notes:upload
```

Optional flags:
- `--dir <path>`: source export directory (default: `dist-notes`)
- `--prev-manifest <path>`: diff against a local previous `manifest.json` instead of fetching remote `manifest.json`
- `--force`: re-upload every chapter and media file regardless of hash match

## 4. Client Caching Behavior & Verification

- **Startup / Notes open**: renders cached `manifest.json` immediately, then revalidates in the background using `If-None-Match` (`ETag`).
- **Chapter open**:
  - Local version matches `manifest.json` (or device is offline): renders instantly with **zero network request**.
  - Missing or outdated while online: fetches hashed chapter JSON with timeout (10s) and exponential backoff (3 retries), validates schema before atomic write. Never overwrites a valid cached chapter with a partial/failed response.
  - Missing while offline: shows a clean offline message instructing the student to connect once.
- **Media LRU cap**: cached `.webp` diagrams are evicted least-recently-used once total media cache exceeds **50 MB**; text chapters remain cached.
- **Settings**: both Web (`/settings`) and Android (`Settings → Storage & Data`) provide a **Clear cached notes** button with live cache usage stats.
