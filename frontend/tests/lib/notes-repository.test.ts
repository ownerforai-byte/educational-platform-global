import { describe, expect, it, vi } from "vitest";
import {
  createNotesRepository,
  MemoryNotesStorage,
  NotesOfflineUncachedError,
  type NotesManifest,
} from "@rn/shared/notes";

const SAMPLE_MANIFEST: NotesManifest = {
  schemaVersion: 1,
  generatedAt: "2026-12-26T00:00:00.000Z",
  chapters: [
    {
      id: "class-11/physics/kinematics",
      grade: 11,
      subject: "physics",
      chapterSlug: "kinematics",
      title: "Kinematics",
      path: "notes/class-11/physics/kinematics.v-aaa11111.json",
      version: "aaa11111",
      byteSize: 120,
      topicCount: 1,
      topics: [{ slug: "01-motion", topicSlug: "motion", title: "Motion" }],
    },
  ],
  media: {
    "/docs/figures/biology/mitosis-stages.jpg": {
      path: "media/class-11/biology/mitosis-stages.v-12345678.webp",
      version: "12345678",
      byteSize: 100,
    },
  },
};

const SAMPLE_CHAPTER = {
  schemaVersion: 1,
  id: "class-11/physics/kinematics",
  grade: 11,
  subject: "physics",
  chapterSlug: "kinematics",
  title: "Kinematics",
  topics: [{ slug: "01-motion", topicSlug: "motion", title: "Motion", notes: ["v = u + at"] }],
};

describe("notesRepository", () => {
  it("serves cached manifest immediately and revalidates with If-None-Match (304)", async () => {
    const storage = new MemoryNotesStorage();
    await storage.saveManifestRecord({
      manifest: SAMPLE_MANIFEST,
      etag: '"etag-v1"',
      savedAt: Date.now(),
    });

    const fetchImpl = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe("https://notes.example.test/manifest.json");
      const headers = new Headers(init?.headers);
      expect(headers.get("If-None-Match")).toBe('"etag-v1"');
      return new Response(null, { status: 304 });
    });

    const repo = createNotesRepository({
      cdnBaseUrl: "https://notes.example.test",
      storage,
      fetchImpl: fetchImpl as unknown as typeof fetch,
      isOnline: () => true,
      baseBackoffMs: 1,
    });

    const onUpdate = vi.fn();
    const manifest = await repo.getManifest({ onUpdate });
    expect(manifest?.generatedAt).toBe(SAMPLE_MANIFEST.generatedAt);
    await new Promise((r) => setTimeout(r, 15));
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("returns cached chapter with zero network request when version matches", async () => {
    const storage = new MemoryNotesStorage();
    await storage.saveManifestRecord({ manifest: SAMPLE_MANIFEST, etag: '"e1"', savedAt: 1 });
    const raw = JSON.stringify(SAMPLE_CHAPTER);
    await storage.saveChapterRecord({
      id: "class-11/physics/kinematics",
      version: "aaa11111",
      byteSize: raw.length,
      json: raw,
      savedAt: 1,
    });

    const fetchImpl = vi.fn(async () => new Response(null, { status: 304 }));
    const repo = createNotesRepository({
      cdnBaseUrl: "https://notes.example.test",
      storage,
      fetchImpl: fetchImpl as unknown as typeof fetch,
      isOnline: () => true,
      baseBackoffMs: 1,
    });

    const result = await repo.getChapterByCoords("class-11-notes", "physics", "kinematics");
    expect(result.source).toBe("cache");
    expect(result.version).toBe("aaa11111");
    expect(result.data.title).toBe("Kinematics");
    // Only background manifest revalidation may fire — zero chapter fetch.
    const chapterCalls = fetchImpl.mock.calls.filter((c) => String(c[0]).includes("kinematics"));
    expect(chapterCalls.length).toBe(0);
  });

  it("throws NotesOfflineUncachedError when offline and chapter is not cached", async () => {
    const storage = new MemoryNotesStorage();
    await storage.saveManifestRecord({ manifest: SAMPLE_MANIFEST, etag: '"e1"', savedAt: 1 });
    const repo = createNotesRepository({
      cdnBaseUrl: "https://notes.example.test",
      storage,
      isOnline: () => false,
      fetchImpl: vi.fn() as unknown as typeof fetch,
    });

    await expect(
      repo.getChapterByCoords("class-11-notes", "physics", "kinematics"),
    ).rejects.toBeInstanceOf(NotesOfflineUncachedError);
  });

  it("never overwrites a valid cached chapter with a corrupt or partial response", async () => {
    const storage = new MemoryNotesStorage();
    await storage.saveManifestRecord({
      manifest: {
        ...SAMPLE_MANIFEST,
        chapters: [{ ...SAMPLE_MANIFEST.chapters[0], version: "bbb22222", path: "notes/class-11/physics/kinematics.v-bbb22222.json" }],
      },
      etag: '"e2"',
      savedAt: 1,
    });
    const raw = JSON.stringify(SAMPLE_CHAPTER);
    await storage.saveChapterRecord({
      id: "class-11/physics/kinematics",
      version: "aaa11111",
      byteSize: raw.length,
      json: raw,
      savedAt: 1,
    });

    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).endsWith("manifest.json")) return new Response(null, { status: 304 });
      return new Response('{"broken": true', { status: 200 });
    });

    const repo = createNotesRepository({
      cdnBaseUrl: "https://notes.example.test",
      storage,
      fetchImpl: fetchImpl as unknown as typeof fetch,
      isOnline: () => true,
      maxRetries: 1,
      baseBackoffMs: 1,
    });

    const res = await repo.getChapter("class-11/physics/kinematics");
    expect(res.source).toBe("stale-fallback");
    expect(res.version).toBe("aaa11111");

    const stillCached = await storage.getChapterRecord("class-11/physics/kinematics");
    expect(stillCached?.version).toBe("aaa11111");
    expect(stillCached?.json).toBe(raw);
  });

  it("retries transient 5xx failures with exponential backoff before succeeding", async () => {
    const storage = new MemoryNotesStorage();
    await storage.saveManifestRecord({ manifest: SAMPLE_MANIFEST, etag: null, savedAt: 1 });
    let attempts = 0;

    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).endsWith("manifest.json")) return new Response(null, { status: 304 });
      attempts++;
      if (attempts < 3) return new Response("boom", { status: 503 });
      return new Response(JSON.stringify(SAMPLE_CHAPTER), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    const repo = createNotesRepository({
      cdnBaseUrl: "https://notes.example.test",
      storage,
      fetchImpl: fetchImpl as unknown as typeof fetch,
      isOnline: () => true,
      maxRetries: 3,
      baseBackoffMs: 1,
    });

    const res = await repo.getChapter("class-11/physics/kinematics");
    expect(res.source).toBe("network");
    expect(attempts).toBe(3);
  });

  it("enforces LRU size cap on cached media while keeping text chapters intact", async () => {
    const storage = new MemoryNotesStorage();
    await storage.saveManifestRecord({
      manifest: {
        ...SAMPLE_MANIFEST,
        media: {
          "media/a.webp": { path: "media/a.webp", version: "1", byteSize: 60 },
          "media/b.webp": { path: "media/b.webp", version: "2", byteSize: 60 },
        },
      },
      etag: null,
      savedAt: 1,
    });
    const raw = JSON.stringify(SAMPLE_CHAPTER);
    await storage.saveChapterRecord({
      id: "class-11/physics/kinematics",
      version: "aaa11111",
      byteSize: raw.length,
      json: raw,
      savedAt: 1,
    });

    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).endsWith("manifest.json")) return new Response(null, { status: 304 });
      return new Response(new Uint8Array(60).fill(7), {
        status: 200,
        headers: { "Content-Type": "image/webp" },
      });
    });

    const repo = createNotesRepository({
      cdnBaseUrl: "https://notes.example.test",
      storage,
      fetchImpl: fetchImpl as unknown as typeof fetch,
      isOnline: () => true,
      mediaCacheCapBytes: 100,
      baseBackoffMs: 1,
    });

    await repo.getMediaBytes("media/a.webp");
    await new Promise((r) => setTimeout(r, 5));
    await repo.getMediaBytes("media/b.webp");

    const stats = await repo.getCacheStats();
    expect(stats.mediaBytes).toBeLessThanOrEqual(100);
    expect(stats.mediaCount).toBe(1);
    expect(stats.chapterCount).toBe(1);

    await repo.clearCachedNotes();
    const afterClear = await repo.getCacheStats();
    expect(afterClear.totalBytes).toBe(0);
    expect(afterClear.chapterCount).toBe(0);
  });
});
