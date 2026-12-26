import {
  NOTES_CDN_BASE_URL,
  NOTES_FETCH_BASE_BACKOFF_MS,
  NOTES_FETCH_MAX_RETRIES,
  NOTES_FETCH_TIMEOUT_MS,
  NOTES_MEDIA_CACHE_CAP_BYTES,
} from "../constants/notes-cdn";
import {
  validateChapterPayload,
  validateManifest,
  validateNebChapterPayload,
  type ChapterManifestEntry,
  type ChapterNotePayload,
  type NebChapterPayload,
  type NotesManifest,
} from "./schema";
import {
  createDefaultNotesStorage,
  type NotesCacheStats,
  type NotesStorageAdapter,
} from "./storage";

export type ChapterSource = "cache" | "network" | "stale-fallback";

export interface ChapterResult<T> {
  data: T;
  version: string;
  source: ChapterSource;
}

export class NotesOfflineUncachedError extends Error {
  readonly chapterId: string;
  readonly chapterTitle: string;

  constructor(chapterId: string, chapterTitle?: string) {
    super(
      `You're offline and "${chapterTitle || chapterId}" isn't saved on this device yet. Connect to the internet once to open it.`,
    );
    this.name = "NotesOfflineUncachedError";
    this.chapterId = chapterId;
    this.chapterTitle = chapterTitle || chapterId;
  }
}

export interface NotesRepositoryOptions {
  cdnBaseUrl?: string;
  storage?: NotesStorageAdapter;
  fetchImpl?: typeof fetch;
  isOnline?: () => boolean;
  mediaCacheCapBytes?: number;
  timeoutMs?: number;
  maxRetries?: number;
  baseBackoffMs?: number;
}

const UNIT_SLUG_ALIASES: Record<string, string> = {
  "classification-of-elements": "classification-of-elements-and-periodic-table",
  "chemical-bonding": "chemical-bonding-and-shapes-of-molecules",
  "oxidation-reduction": "oxidation-and-reduction",
  "basic-concept-organic": "basic-concept-of-organic-chemistry",
  "fundamental-principles-organic": "fundamental-principles-of-organic-chemistry",
  "modern-manufactures": "modern-chemical-manufactures",
  "work-energy-power": "work-energy-and-power",
};

function defaultIsOnline(): boolean {
  if (typeof navigator !== "undefined" && typeof navigator.onLine === "boolean") {
    return navigator.onLine;
  }
  return true;
}

function normalizeGradeDir(gradeOrClassSlug: number | string): string {
  if (typeof gradeOrClassSlug === "number") return `class-${gradeOrClassSlug}`;
  return String(gradeOrClassSlug).replace(/-notes$/, "").toLowerCase();
}

function joinUrl(base: string, relPath: string): string {
  return `${base.replace(/\/+$/, "")}/${relPath.replace(/^\/+/, "")}`;
}

function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 429 || status >= 500;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchWithRetry(
  url: string,
  options: {
    fetchImpl: typeof fetch;
    headers?: Record<string, string>;
    timeoutMs: number;
    maxRetries: number;
    baseBackoffMs: number;
  },
): Promise<Response> {
  const { fetchImpl, headers, timeoutMs, maxRetries, baseBackoffMs } = options;
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(url, {
        method: "GET",
        headers,
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (response.ok || response.status === 304) return response;
      if (!isRetryableStatus(response.status) || attempt === maxRetries) {
        throw new Error(`HTTP ${response.status} fetching ${url}`);
      }
      lastError = new Error(`HTTP ${response.status} fetching ${url}`);
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt === maxRetries) break;
    }
    const jitter = Math.floor(Math.random() * Math.max(10, baseBackoffMs * 0.25));
    await sleep(baseBackoffMs * 2 ** attempt + jitter);
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

export interface NotesRepository {
  readonly cdnBaseUrl: string;
  getManifest(opts?: { onUpdate?: (manifest: NotesManifest) => void }): Promise<NotesManifest | null>;
  revalidateManifest(): Promise<NotesManifest | null>;
  getChapter(chapterId: string): Promise<ChapterResult<ChapterNotePayload>>;
  getChapterByCoords(
    gradeOrClassSlug: number | string,
    subjectSlug: string,
    chapterSlug: string,
  ): Promise<ChapterResult<ChapterNotePayload>>;
  getNebChapter(subjectSlug: string, unitId: string): Promise<ChapterResult<NebChapterPayload>>;
  resolveMediaUrl(pathOrLegacy: string): Promise<string | null>;
  getMediaBytes(pathOrLegacy: string): Promise<{ bytes: Uint8Array; contentType: string; path: string } | null>;
  getCacheStats(): Promise<NotesCacheStats>;
  clearCachedNotes(): Promise<void>;
}

export function createNotesRepository(options: NotesRepositoryOptions = {}): NotesRepository {
  const cdnBaseUrl = (options.cdnBaseUrl || NOTES_CDN_BASE_URL).replace(/\/+$/, "");
  const storage = options.storage ?? createDefaultNotesStorage();
  const fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
  const isOnline = options.isOnline ?? defaultIsOnline;
  const mediaCacheCapBytes = options.mediaCacheCapBytes ?? NOTES_MEDIA_CACHE_CAP_BYTES;
  const timeoutMs = options.timeoutMs ?? NOTES_FETCH_TIMEOUT_MS;
  const maxRetries = options.maxRetries ?? NOTES_FETCH_MAX_RETRIES;
  const baseBackoffMs = options.baseBackoffMs ?? NOTES_FETCH_BASE_BACKOFF_MS;

  let memoryManifest: NotesManifest | null = null;
  let memoryEtag: string | null = null;
  let inflightManifest: Promise<NotesManifest | null> | null = null;
  const activeObjectUrls = new Map<string, string>();
  const inflightChapters = new Map<string, Promise<ChapterResult<unknown>>>();

  async function evictMediaIfOverCap(): Promise<void> {
    if (mediaCacheCapBytes <= 0) return;
    const items = await storage.listMediaMeta();
    let total = items.reduce((sum, item) => sum + (item.byteSize || 0), 0);
    if (total <= mediaCacheCapBytes) return;
    const sorted = [...items].sort((a, b) => a.lastAccessedAt - b.lastAccessedAt);
    for (const item of sorted) {
      if (total <= mediaCacheCapBytes) break;
      await storage.deleteMedia(item.path);
      const url = activeObjectUrls.get(item.path);
      if (url && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
        URL.revokeObjectURL(url);
        activeObjectUrls.delete(item.path);
      }
      total -= item.byteSize || 0;
    }
  }

  async function revalidateManifest(): Promise<NotesManifest | null> {
    if (!isOnline()) return memoryManifest;
    if (inflightManifest) return inflightManifest;

    inflightManifest = (async () => {
      try {
        if (!memoryManifest) {
          const cached = await storage.getManifestRecord();
          if (cached) {
            memoryManifest = cached.manifest;
            memoryEtag = cached.etag;
          }
        }
        const headers: Record<string, string> = {};
        if (memoryEtag) headers["If-None-Match"] = memoryEtag;

        const res = await fetchWithRetry(joinUrl(cdnBaseUrl, "manifest.json"), {
          fetchImpl,
          headers,
          timeoutMs,
          maxRetries,
          baseBackoffMs,
        });

        if (res.status === 304) return memoryManifest;
        const json = await res.json();
        const validated = validateManifest(json);
        const etag = res.headers.get("etag") ?? res.headers.get("ETag") ?? memoryEtag;
        await storage.saveManifestRecord({
          manifest: validated,
          etag,
          savedAt: Date.now(),
        });
        memoryManifest = validated;
        memoryEtag = etag;
        return validated;
      } catch {
        return memoryManifest;
      } finally {
        inflightManifest = null;
      }
    })();

    return inflightManifest;
  }

  async function getManifest(opts?: {
    onUpdate?: (manifest: NotesManifest) => void;
  }): Promise<NotesManifest | null> {
    if (!memoryManifest) {
      const cached = await storage.getManifestRecord();
      if (cached) {
        memoryManifest = cached.manifest;
        memoryEtag = cached.etag;
      }
    }

    if (memoryManifest) {
      if (isOnline()) {
        const previousGeneratedAt = memoryManifest.generatedAt;
        void revalidateManifest().then((fresh) => {
          if (fresh && fresh.generatedAt !== previousGeneratedAt) {
            opts?.onUpdate?.(fresh);
          }
        });
      }
      return memoryManifest;
    }

    if (!isOnline()) return null;
    const fresh = await revalidateManifest();
    if (fresh) opts?.onUpdate?.(fresh);
    return fresh;
  }

  function findChapterEntry(
    manifest: NotesManifest,
    chapterId: string,
  ): ChapterManifestEntry | undefined {
    const exact = manifest.chapters.find((c) => c.id === chapterId);
    if (exact) return exact;
    const parts = chapterId.split("/");
    if (parts.length !== 3) return undefined;
    const [cls, subject, unit] = parts;
    const aliased = UNIT_SLUG_ALIASES[unit];
    if (aliased) {
      const hit = manifest.chapters.find((c) => c.id === `${cls}/${subject}/${aliased}`);
      if (hit) return hit;
    }
    return undefined;
  }

  async function fetchAndCacheJson<T>(
    cacheKey: string,
    title: string,
    remotePath: string | undefined,
    expectedVersion: string | undefined,
    validator: (raw: unknown) => T,
  ): Promise<ChapterResult<T>> {
    const cached = await storage.getChapterRecord(cacheKey);
    let parsedCached: T | null = null;
    if (cached) {
      try {
        parsedCached = validator(JSON.parse(cached.json));
      } catch {
        parsedCached = null;
      }
    }

    // 1. Offline or version match → render instantly with ZERO network request
    if (
      parsedCached !== null &&
      cached &&
      (!isOnline() || (expectedVersion && cached.version === expectedVersion))
    ) {
      return { data: parsedCached, version: cached.version, source: "cache" };
    }

    // 2. Offline and uncached → explicit clean error
    if (!isOnline()) {
      throw new NotesOfflineUncachedError(cacheKey, title);
    }

    if (!remotePath || !expectedVersion) {
      if (parsedCached !== null && cached) {
        return { data: parsedCached, version: cached.version, source: "stale-fallback" };
      }
      throw new Error(`Chapter not found in manifest: ${cacheKey}`);
    }

    // 3. Dedupe concurrent fetches for the same key
    const existing = inflightChapters.get(cacheKey);
    if (existing) return existing as Promise<ChapterResult<T>>;

    const task = (async (): Promise<ChapterResult<T>> => {
      try {
        const res = await fetchWithRetry(joinUrl(cdnBaseUrl, remotePath), {
          fetchImpl,
          timeoutMs,
          maxRetries,
          baseBackoffMs,
        });
        const rawText = await res.text();
        let parsedJson: unknown;
        try {
          parsedJson = JSON.parse(rawText);
        } catch (parseErr) {
          throw new Error(`Invalid JSON for ${cacheKey}: ${String(parseErr)}`);
        }
        // Validate schema BEFORE writing atomically so a corrupt/partial
        // response can never overwrite a valid cached chapter.
        const validated = validator(parsedJson);
        const byteSize = new TextEncoder().encode(rawText).byteLength;
        await storage.saveChapterRecord({
          id: cacheKey,
          version: expectedVersion,
          byteSize,
          json: rawText,
          savedAt: Date.now(),
        });
        return { data: validated, version: expectedVersion, source: "network" };
      } catch (err) {
        if (parsedCached !== null && cached) {
          return { data: parsedCached, version: cached.version, source: "stale-fallback" };
        }
        throw err;
      } finally {
        inflightChapters.delete(cacheKey);
      }
    })();

    inflightChapters.set(cacheKey, task as Promise<ChapterResult<unknown>>);
    return task;
  }

  async function getChapter(chapterId: string): Promise<ChapterResult<ChapterNotePayload>> {
    const manifest = await getManifest();
    const entry = manifest ? findChapterEntry(manifest, chapterId) : undefined;
    const key = entry?.id ?? chapterId;
    return fetchAndCacheJson<ChapterNotePayload>(
      key,
      entry?.title ?? chapterId,
      entry?.path,
      entry?.version,
      validateChapterPayload,
    );
  }

  async function getChapterByCoords(
    gradeOrClassSlug: number | string,
    subjectSlug: string,
    chapterSlug: string,
  ): Promise<ChapterResult<ChapterNotePayload>> {
    const classDir = normalizeGradeDir(gradeOrClassSlug);
    const id = `${classDir}/${subjectSlug.toLowerCase()}/${chapterSlug.toLowerCase()}`;
    return getChapter(id);
  }

  async function getNebChapter(
    subjectSlug: string,
    unitId: string,
  ): Promise<ChapterResult<NebChapterPayload>> {
    const manifest = await getManifest();
    const chapterId = `class-11/${subjectSlug.toLowerCase()}/${unitId.toLowerCase()}`;
    const entry = manifest ? findChapterEntry(manifest, chapterId) : undefined;
    const key = `${entry?.id ?? chapterId}/neb`;
    return fetchAndCacheJson<NebChapterPayload>(
      key,
      entry?.title ?? `${subjectSlug} — ${unitId}`,
      entry?.nebPath,
      entry?.nebVersion,
      validateNebChapterPayload,
    );
  }

  async function resolveMediaPath(pathOrLegacy: string): Promise<string | null> {
    if (!pathOrLegacy) return null;
    if (pathOrLegacy.startsWith("media/")) return pathOrLegacy;
    const manifest = await getManifest();
    const entry =
      manifest?.media?.[pathOrLegacy] ??
      manifest?.media?.[pathOrLegacy.startsWith("/") ? pathOrLegacy : `/${pathOrLegacy}`];
    return entry?.path ?? null;
  }

  async function getMediaBytes(
    pathOrLegacy: string,
  ): Promise<{ bytes: Uint8Array; contentType: string; path: string } | null> {
    const mediaPath = await resolveMediaPath(pathOrLegacy);
    if (!mediaPath) return null;

    const cached = await storage.getMediaRecord(mediaPath);
    if (cached) {
      return { bytes: cached.bytes, contentType: cached.contentType, path: mediaPath };
    }
    if (!isOnline()) return null;

    const res = await fetchWithRetry(joinUrl(cdnBaseUrl, mediaPath), {
      fetchImpl,
      timeoutMs,
      maxRetries,
      baseBackoffMs,
    });
    const arr = new Uint8Array(await res.arrayBuffer());
    const contentType = res.headers.get("content-type") || "image/webp";
    await storage.saveMediaRecord({
      path: mediaPath,
      bytes: arr,
      byteSize: arr.byteLength,
      contentType,
      lastAccessedAt: Date.now(),
    });
    await evictMediaIfOverCap();
    return { bytes: arr, contentType, path: mediaPath };
  }

  async function resolveMediaUrl(pathOrLegacy: string): Promise<string | null> {
    if (!pathOrLegacy) return null;
    if (/^https?:\/\//i.test(pathOrLegacy)) return pathOrLegacy;
    const mediaPath = await resolveMediaPath(pathOrLegacy);
    if (!mediaPath) return null;

    const existingUrl = activeObjectUrls.get(mediaPath);
    if (existingUrl) return existingUrl;

    try {
      const record = await getMediaBytes(mediaPath);
      if (record && typeof Blob !== "undefined" && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
        const blobCopy = new Uint8Array(record.bytes);
        const url = URL.createObjectURL(new Blob([blobCopy], { type: record.contentType }));
        activeObjectUrls.set(mediaPath, url);
        return url;
      }
    } catch {
      // Fallback to direct CDN URL when online and Blob/IndexedDB isn't usable
    }
    return isOnline() ? joinUrl(cdnBaseUrl, mediaPath) : null;
  }

  async function getCacheStats(): Promise<NotesCacheStats> {
    return storage.getStats();
  }

  async function clearCachedNotes(): Promise<void> {
    for (const url of activeObjectUrls.values()) {
      if (typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
        URL.revokeObjectURL(url);
      }
    }
    activeObjectUrls.clear();
    memoryManifest = null;
    memoryEtag = null;
    inflightChapters.clear();
    await storage.clearAll();
  }

  return {
    cdnBaseUrl,
    getManifest,
    revalidateManifest,
    getChapter,
    getChapterByCoords,
    getNebChapter,
    resolveMediaUrl,
    getMediaBytes,
    getCacheStats,
    clearCachedNotes,
  };
}
