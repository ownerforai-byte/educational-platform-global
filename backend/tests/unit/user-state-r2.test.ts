import { beforeEach, describe, expect, it, vi } from "vitest";
import sharp from "sharp";

const { r2Active, r2Delete, r2Download, r2Upload } = vi.hoisted(() => ({
  r2Active: vi.fn(),
  r2Delete: vi.fn(),
  r2Download: vi.fn(),
  r2Upload: vi.fn(),
}));

vi.mock("../../src/services/profile-storage.js", () => ({
  accountStorageObject: vi.fn(async () => ({ ok: true })),
  releaseStoragePath: vi.fn(async () => {}),
}));

vi.mock("../../src/storage/r2.js", () => ({
  isR2StorageActive: r2Active,
  r2Delete,
  r2Download,
  r2Upload,
}));

type FakeObject = { buffer: Buffer; contentType: string };
const objects = new Map<string, FakeObject>();

beforeEach(async () => {
  objects.clear();
  const { clearUserStateCache } = await import("../../src/services/user-state-r2.js");
  clearUserStateCache();
  r2Active.mockReset().mockReturnValue(true);
  r2Delete.mockReset().mockImplementation(async (key: string) => {
    objects.delete(key);
  });
  r2Download.mockReset().mockImplementation(async (key: string) => objects.get(key) ?? null);
  r2Upload.mockReset().mockImplementation(async (key: string, body: Buffer, contentType: string) => {
    objects.set(key, { buffer: Buffer.from(body), contentType });
    return { url: "https://example.invalid/object" };
  });
});

describe("R2 per-user state storage (notes, journal, bookmarks, goals)", () => {
  it("stores, loads, and isolates per-user JSON state in R2", async () => {
    const {
      saveUserStateToR2,
      loadUserStateFromR2,
      deleteUserStateFromR2,
      userStateObjectKey,
    } = await import("../../src/services/user-state-r2.js");

    const notes = [{ id: "n1", title: "Kinematics", body: "v = u + at", updatedAt: "2026-12-14T00:00:00Z" }];
    const journal = [{ id: "j1", title: "Day 1", body: "Solved 20 MCQs", createdAt: 1000, updatedAt: 1000 }];

    expect(
      await saveUserStateToR2("user-1", "personal-notes", {
        payload: notes,
        version: 1,
        updatedAt: "2026-12-14T00:00:00Z",
      }),
    ).toBe(true);
    expect(
      await saveUserStateToR2("user-1", "journal", {
        payload: journal,
        version: 1,
        updatedAt: "2026-12-14T00:00:00Z",
      }),
    ).toBe(true);

    expect(objects.has(userStateObjectKey("user-1", "personal-notes"))).toBe(true);
    expect(objects.has(userStateObjectKey("user-1", "journal"))).toBe(true);
    expect(userStateObjectKey("user-1", "personal-notes")).toBe("user-state/notes/user-1/personal-notes.json");
    expect(userStateObjectKey("user-1", "journal")).toBe("user-state/journal/user-1/journal.json");
    expect(userStateObjectKey("user-1", "bookmarks")).toBe("user-state/bookmarks/user-1/bookmarks.json");
    expect(userStateObjectKey("user-1", "study-goals")).toBe("user-state/study-progress/user-1/study-goals.json");
    expect(userStateObjectKey("user-1", "srs")).toBe("user-state/study-progress/user-1/srs.json");
    expect(userStateObjectKey("user-1", "streaks")).toBe("user-state/study-progress/user-1/streaks.json");
    expect(userStateObjectKey("user-1", "preferences")).toBe("user-state/preferences/user-1/preferences.json");

    const loadedNotes = await loadUserStateFromR2("user-1", "personal-notes");
    expect(loadedNotes?.payload).toEqual(notes);
    expect(loadedNotes?.version).toBe(1);

    // Account isolation: user-2 cannot see user-1's journal or notes
    expect(await loadUserStateFromR2("user-2", "personal-notes")).toBeNull();
    expect(await loadUserStateFromR2("user-2", "journal")).toBeNull();

    expect(await deleteUserStateFromR2("user-1", "journal")).toBe(true);
    expect(await loadUserStateFromR2("user-1", "journal")).toBeNull();
    expect(await loadUserStateFromR2("user-1", "personal-notes")).not.toBeNull();
  });

  it("falls back to legacy unclassified key on read and forwards userMeta on save", async () => {
    const {
      saveUserStateToR2,
      loadUserStateFromR2,
      legacyUserStateObjectKey,
      userStateObjectKey,
    } = await import("../../src/services/user-state-r2.js");
    const { accountStorageObject } = await import("../../src/services/profile-storage.js");

    const legacyPayload = {
      payload: [{ id: "old-1", title: "Legacy Note" }],
      version: 3,
      updatedAt: "2026-12-01T00:00:00Z",
    };
    objects.set(legacyUserStateObjectKey("legacy-user", "personal-notes"), {
      buffer: Buffer.from(JSON.stringify(legacyPayload)),
      contentType: "application/json",
    });

    const loaded = await loadUserStateFromR2("legacy-user", "personal-notes");
    expect(loaded?.payload).toEqual(legacyPayload.payload);
    expect(loaded?.version).toBe(3);

    await saveUserStateToR2(
      "owner-1",
      "personal-notes",
      { payload: [{ id: "n2" }], version: 1, updatedAt: "2026-12-19T00:00:00Z" },
      { email: "ravikisan1814@gmail.com", role: "owner", plan: "owner" },
    );

    expect(accountStorageObject).toHaveBeenCalledWith(
      "owner-1",
      userStateObjectKey("owner-1", "personal-notes"),
      expect.any(Number),
      { email: "ravikisan1814@gmail.com", role: "owner", plan: "owner" },
    );
  });
});

describe("Profile & banner images at any resolution and format", () => {
  it("accepts and processes tiny low-resolution images (1x1 and 16x16)", async () => {
    const { processProfileImage } = await import("../../src/services/profile-image.js");

    const tiny1x1 = await sharp({
      create: { width: 1, height: 1, channels: 4, background: { r: 255, g: 0, b: 0, alpha: 1 } },
    })
      .png()
      .toBuffer();

    const tiny16x16 = await sharp({
      create: { width: 16, height: 16, channels: 3, background: { r: 30, g: 144, b: 255 } },
    })
      .jpeg()
      .toBuffer();

    const avatarOut = await processProfileImage(tiny1x1, "avatar");
    expect(avatarOut.contentType).toBe("image/webp");
    expect(avatarOut.byteSize).toBeGreaterThan(0);

    const coverOut = await processProfileImage(tiny16x16, "cover");
    expect(coverOut.contentType).toBe("image/webp");
    expect(coverOut.byteSize).toBeGreaterThan(0);
  });

  it("accepts and processes high-resolution images (3000x2000) and SVG", async () => {
    const { processProfileImage } = await import("../../src/services/profile-image.js");
    const { detectImageFormat } = await import("../../src/services/profile-image-formats.js");

    const highRes = await sharp({
      create: { width: 3000, height: 2000, channels: 3, background: { r: 16, g: 185, b: 129 } },
    })
      .jpeg({ quality: 90 })
      .toBuffer();

    const avatarOut = await processProfileImage(highRes, "avatar");
    expect(avatarOut.contentType).toBe("image/webp");
    const avatarMeta = await sharp(avatarOut.buffer).metadata();
    expect(avatarMeta.width).toBe(512);
    expect(avatarMeta.height).toBe(512);

    const coverOut = await processProfileImage(highRes, "cover");
    expect(coverOut.contentType).toBe("image/webp");
    const coverMeta = await sharp(coverOut.buffer).metadata();
    expect(coverMeta.width).toBe(1600);
    expect(coverMeta.height).toBe(600);

    const svgBuf = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#2563eb"/></svg>');
    expect(detectImageFormat(svgBuf)?.format).toBe("svg");
    const svgOut = await processProfileImage(svgBuf, "avatar");
    expect(svgOut.contentType).toBe("image/webp");
  });
});
