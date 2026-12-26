import type { NotesManifest } from "./schema";

export interface CachedManifestRecord {
  manifest: NotesManifest;
  etag: string | null;
  savedAt: number;
}

export interface CachedChapterRecord {
  id: string;
  version: string;
  byteSize: number;
  json: string;
  savedAt: number;
}

export interface CachedMediaMeta {
  path: string;
  byteSize: number;
  lastAccessedAt: number;
}

export interface CachedMediaRecord extends CachedMediaMeta {
  bytes: Uint8Array;
  contentType: string;
}

export interface NotesCacheStats {
  chapterCount: number;
  chapterBytes: number;
  mediaCount: number;
  mediaBytes: number;
  totalBytes: number;
}

export interface NotesStorageAdapter {
  getManifestRecord(): Promise<CachedManifestRecord | null>;
  saveManifestRecord(record: CachedManifestRecord): Promise<void>;
  getChapterRecord(chapterId: string): Promise<CachedChapterRecord | null>;
  saveChapterRecord(record: CachedChapterRecord): Promise<void>;
  getMediaRecord(mediaPath: string): Promise<CachedMediaRecord | null>;
  saveMediaRecord(record: CachedMediaRecord): Promise<void>;
  listMediaMeta(): Promise<CachedMediaMeta[]>;
  deleteMedia(mediaPath: string): Promise<void>;
  getStats(): Promise<NotesCacheStats>;
  clearAll(): Promise<void>;
}

/** Optional Android WebView bridge (`window.RnNotesCache`) backed by `filesDir/notes_cache`. */
export interface AndroidNotesCacheBridge {
  getManifestJson(): string;
  getManifestEtag(): string;
  saveManifestJson(json: string, etag: string): boolean;
  getChapterJson(chapterId: string): string;
  getChapterVersion(chapterId: string): string;
  saveChapterJson(chapterId: string, version: string, json: string): boolean;
  getMediaBase64(mediaPath: string): string;
  saveMediaBase64(mediaPath: string, contentType: string, base64: string): boolean;
  listMediaMetaJson(): string;
  deleteMedia(mediaPath: string): boolean;
  getStatsJson(): string;
  clearAll(): boolean;
}

export function getAndroidNotesCacheBridge(): AndroidNotesCacheBridge | null {
  if (typeof globalThis === "undefined") return null;
  const w = globalThis as unknown as { RnNotesCache?: Partial<AndroidNotesCacheBridge> };
  const b = w.RnNotesCache;
  if (
    b &&
    typeof b.getManifestJson === "function" &&
    typeof b.saveManifestJson === "function" &&
    typeof b.getChapterJson === "function" &&
    typeof b.saveChapterJson === "function" &&
    typeof b.clearAll === "function"
  ) {
    return b as AndroidNotesCacheBridge;
  }
  return null;
}

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") return Buffer.from(bytes).toString("base64");
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  if (typeof Buffer !== "undefined") return new Uint8Array(Buffer.from(base64, "base64"));
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** Adapter backed by the Android native `filesDir/notes_cache` disk store via JS bridge. */
export class AndroidBridgeNotesStorage implements NotesStorageAdapter {
  constructor(private readonly bridge: AndroidNotesCacheBridge) {}

  async getManifestRecord(): Promise<CachedManifestRecord | null> {
    const raw = this.bridge.getManifestJson();
    if (!raw) return null;
    try {
      const manifest = JSON.parse(raw) as NotesManifest;
      const etag = this.bridge.getManifestEtag() || null;
      return { manifest, etag, savedAt: Date.now() };
    } catch {
      return null;
    }
  }

  async saveManifestRecord(record: CachedManifestRecord): Promise<void> {
    this.bridge.saveManifestJson(JSON.stringify(record.manifest), record.etag ?? "");
  }

  async getChapterRecord(chapterId: string): Promise<CachedChapterRecord | null> {
    const json = this.bridge.getChapterJson(chapterId);
    if (!json) return null;
    const version = this.bridge.getChapterVersion(chapterId) || "";
    return {
      id: chapterId,
      version,
      byteSize: new TextEncoder().encode(json).byteLength,
      json,
      savedAt: Date.now(),
    };
  }

  async saveChapterRecord(record: CachedChapterRecord): Promise<void> {
    this.bridge.saveChapterJson(record.id, record.version, record.json);
  }

  async getMediaRecord(mediaPath: string): Promise<CachedMediaRecord | null> {
    if (typeof this.bridge.getMediaBase64 !== "function") return null;
    const raw = this.bridge.getMediaBase64(mediaPath);
    if (!raw) return null;
    try {
      const bytes = base64ToBytes(raw);
      return {
        path: mediaPath,
        bytes,
        byteSize: bytes.byteLength,
        contentType: "image/webp",
        lastAccessedAt: Date.now(),
      };
    } catch {
      return null;
    }
  }

  async saveMediaRecord(record: CachedMediaRecord): Promise<void> {
    if (typeof this.bridge.saveMediaBase64 !== "function") return;
    this.bridge.saveMediaBase64(
      record.path,
      record.contentType,
      bytesToBase64(record.bytes),
    );
  }

  async listMediaMeta(): Promise<CachedMediaMeta[]> {
    if (typeof this.bridge.listMediaMetaJson !== "function") return [];
    const raw = this.bridge.listMediaMetaJson();
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as CachedMediaMeta[]) : [];
    } catch {
      return [];
    }
  }

  async deleteMedia(mediaPath: string): Promise<void> {
    if (typeof this.bridge.deleteMedia !== "function") return;
    this.bridge.deleteMedia(mediaPath);
  }

  async getStats(): Promise<NotesCacheStats> {
    if (typeof this.bridge.getStatsJson === "function") {
      try {
        const raw = this.bridge.getStatsJson();
        if (raw) return JSON.parse(raw) as NotesCacheStats;
      } catch {
        // fall through
      }
    }
    return { chapterCount: 0, chapterBytes: 0, mediaCount: 0, mediaBytes: 0, totalBytes: 0 };
  }

  async clearAll(): Promise<void> {
    this.bridge.clearAll();
  }
}

/** IndexedDB adapter for web browsers (`verner-notes-cache-v1`). */
const DB_NAME = "verner-notes-cache-v1";
const DB_VERSION = 1;
const STORE_META = "meta";
const STORE_CHAPTERS = "chapters";
const STORE_MEDIA = "media";

export class IndexedDbNotesStorage implements NotesStorageAdapter {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private openDb(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_META)) db.createObjectStore(STORE_META);
        if (!db.objectStoreNames.contains(STORE_CHAPTERS)) {
          db.createObjectStore(STORE_CHAPTERS, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_MEDIA)) {
          db.createObjectStore(STORE_MEDIA, { keyPath: "path" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        this.dbPromise = null;
        reject(req.error ?? new Error("IndexedDB open failed"));
      };
    });
    return this.dbPromise;
  }

  private tx<T>(
    storeName: string,
    mode: IDBTransactionMode,
    op: (store: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> {
    return this.openDb().then(
      (db) =>
        new Promise<T>((resolve, reject) => {
          const tx = db.transaction(storeName, mode);
          const req = op(tx.objectStore(storeName));
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error ?? new Error("IndexedDB operation failed"));
        }),
    );
  }

  async getManifestRecord(): Promise<CachedManifestRecord | null> {
    const rec = await this.tx<CachedManifestRecord | undefined>(STORE_META, "readonly", (s) =>
      s.get("manifest"),
    );
    return rec ?? null;
  }

  async saveManifestRecord(record: CachedManifestRecord): Promise<void> {
    await this.tx(STORE_META, "readwrite", (s) => s.put(record, "manifest"));
  }

  async getChapterRecord(chapterId: string): Promise<CachedChapterRecord | null> {
    const rec = await this.tx<CachedChapterRecord | undefined>(STORE_CHAPTERS, "readonly", (s) =>
      s.get(chapterId),
    );
    return rec ?? null;
  }

  async saveChapterRecord(record: CachedChapterRecord): Promise<void> {
    await this.tx(STORE_CHAPTERS, "readwrite", (s) => s.put(record));
  }

  async getMediaRecord(mediaPath: string): Promise<CachedMediaRecord | null> {
    const rec = await this.tx<CachedMediaRecord | undefined>(STORE_MEDIA, "readonly", (s) =>
      s.get(mediaPath),
    );
    if (!rec) return null;
    const updated: CachedMediaRecord = { ...rec, lastAccessedAt: Date.now() };
    void this.tx(STORE_MEDIA, "readwrite", (s) => s.put(updated)).catch(() => {});
    return updated;
  }

  async saveMediaRecord(record: CachedMediaRecord): Promise<void> {
    await this.tx(STORE_MEDIA, "readwrite", (s) => s.put(record));
  }

  async listMediaMeta(): Promise<CachedMediaMeta[]> {
    const all = await this.tx<CachedMediaRecord[]>(STORE_MEDIA, "readonly", (s) => s.getAll());
    return (all ?? []).map((r) => ({
      path: r.path,
      byteSize: r.byteSize,
      lastAccessedAt: r.lastAccessedAt,
    }));
  }

  async deleteMedia(mediaPath: string): Promise<void> {
    await this.tx(STORE_MEDIA, "readwrite", (s) => s.delete(mediaPath));
  }

  async getStats(): Promise<NotesCacheStats> {
    const [chapters, media] = await Promise.all([
      this.tx<CachedChapterRecord[]>(STORE_CHAPTERS, "readonly", (s) => s.getAll()),
      this.tx<CachedMediaRecord[]>(STORE_MEDIA, "readonly", (s) => s.getAll()),
    ]);
    const chapterBytes = (chapters ?? []).reduce((n, c) => n + (c.byteSize || 0), 0);
    const mediaBytes = (media ?? []).reduce((n, m) => n + (m.byteSize || 0), 0);
    return {
      chapterCount: (chapters ?? []).length,
      chapterBytes,
      mediaCount: (media ?? []).length,
      mediaBytes,
      totalBytes: chapterBytes + mediaBytes,
    };
  }

  async clearAll(): Promise<void> {
    const db = await this.openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_META, STORE_CHAPTERS, STORE_MEDIA], "readwrite");
      tx.objectStore(STORE_META).clear();
      tx.objectStore(STORE_CHAPTERS).clear();
      tx.objectStore(STORE_MEDIA).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB clear failed"));
    });
  }
}

/** In-memory adapter for SSR, Node tests, and restricted browser contexts. */
export class MemoryNotesStorage implements NotesStorageAdapter {
  private manifest: CachedManifestRecord | null = null;
  private chapters = new Map<string, CachedChapterRecord>();
  private media = new Map<string, CachedMediaRecord>();

  async getManifestRecord(): Promise<CachedManifestRecord | null> {
    return this.manifest;
  }

  async saveManifestRecord(record: CachedManifestRecord): Promise<void> {
    this.manifest = record;
  }

  async getChapterRecord(chapterId: string): Promise<CachedChapterRecord | null> {
    return this.chapters.get(chapterId) ?? null;
  }

  async saveChapterRecord(record: CachedChapterRecord): Promise<void> {
    this.chapters.set(record.id, record);
  }

  async getMediaRecord(mediaPath: string): Promise<CachedMediaRecord | null> {
    const rec = this.media.get(mediaPath);
    if (!rec) return null;
    rec.lastAccessedAt = Date.now();
    return rec;
  }

  async saveMediaRecord(record: CachedMediaRecord): Promise<void> {
    this.media.set(record.path, record);
  }

  async listMediaMeta(): Promise<CachedMediaMeta[]> {
    return [...this.media.values()].map((m) => ({
      path: m.path,
      byteSize: m.byteSize,
      lastAccessedAt: m.lastAccessedAt,
    }));
  }

  async deleteMedia(mediaPath: string): Promise<void> {
    this.media.delete(mediaPath);
  }

  async getStats(): Promise<NotesCacheStats> {
    const chapterBytes = [...this.chapters.values()].reduce((n, c) => n + c.byteSize, 0);
    const mediaBytes = [...this.media.values()].reduce((n, m) => n + m.byteSize, 0);
    return {
      chapterCount: this.chapters.size,
      chapterBytes,
      mediaCount: this.media.size,
      mediaBytes,
      totalBytes: chapterBytes + mediaBytes,
    };
  }

  async clearAll(): Promise<void> {
    this.manifest = null;
    this.chapters.clear();
    this.media.clear();
  }
}

export function createDefaultNotesStorage(): NotesStorageAdapter {
  const bridge = getAndroidNotesCacheBridge();
  if (bridge) return new AndroidBridgeNotesStorage(bridge);
  if (typeof indexedDB !== "undefined") return new IndexedDbNotesStorage();
  return new MemoryNotesStorage();
}
