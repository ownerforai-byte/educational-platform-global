import { isR2StorageActive, r2Delete, r2Download, r2Upload } from "../storage/r2.js";
import { accountStorageObject, releaseStoragePath } from "./profile-storage.js";

const USER_STATE_PREFIX = "user-state";
const NAMESPACE_RE = /^[a-z0-9_-]{1,64}$/;
const CACHE_TTL_MS = 30_000;
const CACHE_MAX_ENTRIES = 500;

export interface StoredUserState {
  payload: unknown;
  version: number;
  updatedAt: string;
}

const stateLocks = new Map<string, Promise<void>>();
const readCache = new Map<string, { value: StoredUserState | null; expiresAt: number }>();

function getCached(key: string): StoredUserState | null | undefined {
  const entry = readCache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    readCache.delete(key);
    return undefined;
  }
  return entry.value;
}

function setCached(key: string, value: StoredUserState | null): void {
  if (readCache.size >= CACHE_MAX_ENTRIES) {
    const oldest = readCache.keys().next().value;
    if (oldest !== undefined) readCache.delete(oldest);
  }
  readCache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

export function clearUserStateCache(): void {
  readCache.clear();
}

function userSegment(userId: string): string {
  if (!userId.trim()) throw new Error("User id is required");
  return /^[A-Za-z0-9_-]+$/.test(userId) && userId !== "." && userId !== ".."
    ? userId
    : `u-${Buffer.from(userId).toString("base64url")}`;
}

export function sanitizeUserStateNamespace(namespace: string): string {
  const safe = namespace.trim().slice(0, 64);
  if (!NAMESPACE_RE.test(safe)) {
    throw new Error("Invalid user-state namespace");
  }
  return safe;
}

export type UserStateR2Category =
  | "profile"
  | "notes"
  | "journal"
  | "bookmarks"
  | "study-progress"
  | "preferences"
  | "other";

export type UserStateR2UserMeta = Parameters<typeof accountStorageObject>[3];

const PROFILE_NAMESPACES = new Set(["profile"]);
const NOTES_NAMESPACES = new Set(["notes", "my-notes", "personal-notes"]);
const JOURNAL_NAMESPACES = new Set(["journal", "study-journal"]);
const BOOKMARK_NAMESPACES = new Set(["bookmarks"]);
const STUDY_PROGRESS_NAMESPACES = new Set([
  "srs",
  "streaks",
  "study-goals",
  "planner",
  "revision",
  "lab-progress",
  "progress",
  "quiz-history",
  "practice-history",
]);
const PREFERENCES_NAMESPACES = new Set(["preferences", "settings", "theme"]);

export function classifyUserStateCategory(namespace: string): UserStateR2Category {
  const safe = sanitizeUserStateNamespace(namespace);
  if (PROFILE_NAMESPACES.has(safe)) return "profile";
  if (NOTES_NAMESPACES.has(safe)) return "notes";
  if (JOURNAL_NAMESPACES.has(safe)) return "journal";
  if (BOOKMARK_NAMESPACES.has(safe)) return "bookmarks";
  if (STUDY_PROGRESS_NAMESPACES.has(safe)) return "study-progress";
  if (PREFERENCES_NAMESPACES.has(safe)) return "preferences";
  return "other";
}

export function userStateObjectKey(userId: string, namespace: string): string {
  const safe = sanitizeUserStateNamespace(namespace);
  return `${USER_STATE_PREFIX}/${classifyUserStateCategory(safe)}/${userSegment(userId)}/${safe}.json`;
}

/** Legacy pre-classification key retained for zero-downtime backward-compatible reads/deletes. */
export function legacyUserStateObjectKey(userId: string, namespace: string): string {
  return `${USER_STATE_PREFIX}/${userSegment(userId)}/${sanitizeUserStateNamespace(namespace)}.json`;
}

async function withStateLock<T>(key: string, operation: () => Promise<T>): Promise<T> {
  const previous = stateLocks.get(key) ?? Promise.resolve();
  let release!: () => void;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  stateLocks.set(key, current);
  await previous;
  try {
    return await operation();
  } finally {
    release();
    if (stateLocks.get(key) === current) stateLocks.delete(key);
  }
}

function parseStoredUserState(buffer: Buffer): StoredUserState | null {
  try {
    const parsed: unknown = JSON.parse(buffer.toString("utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const row = parsed as Record<string, unknown>;
    if (row.payload === undefined || row.payload === null || typeof row.payload !== "object") {
      return null;
    }
    const version =
      typeof row.version === "number" && Number.isInteger(row.version) && row.version >= 0
        ? row.version
        : 1;
    const updatedAt =
      typeof row.updatedAt === "string" && row.updatedAt
        ? row.updatedAt
        : new Date().toISOString();
    return {
      payload: row.payload,
      version,
      updatedAt,
    };
  } catch {
    return null;
  }
}

export async function loadUserStateFromR2(
  userId: string,
  namespace: string,
): Promise<StoredUserState | null> {
  if (!isR2StorageActive()) return null;
  const key = userStateObjectKey(userId, namespace);
  const cached = getCached(key);
  if (cached !== undefined) return cached;
  let object = await r2Download(key);
  if (!object) {
    object = await r2Download(legacyUserStateObjectKey(userId, namespace));
  }
  const parsed = object ? parseStoredUserState(object.buffer) : null;
  setCached(key, parsed);
  return parsed;
}

export async function saveUserStateToR2(
  userId: string,
  namespace: string,
  state: StoredUserState,
  userMeta?: UserStateR2UserMeta,
): Promise<boolean> {
  if (!isR2StorageActive()) return false;
  const key = userStateObjectKey(userId, namespace);
  return withStateLock(key, async () => {
    const body = Buffer.from(JSON.stringify(state));
    const reserved = await accountStorageObject(userId, key, body.byteLength, {
      email: userMeta?.email ?? "",
      role: userMeta?.role ?? null,
      plan: userMeta?.plan ?? null,
    });
    if (!reserved.ok && reserved.reason === "quota") return false;
    try {
      await r2Upload(key, body, "application/json", { cacheControl: "private, no-store" });
      setCached(key, state);
      return true;
    } catch (err) {
      await releaseStoragePath(userId, key).catch(() => undefined);
      readCache.delete(key);
      throw err;
    }
  });
}

export async function deleteUserStateFromR2(
  userId: string,
  namespace: string,
): Promise<boolean> {
  if (!isR2StorageActive()) return false;
  const key = userStateObjectKey(userId, namespace);
  const legacyKey = legacyUserStateObjectKey(userId, namespace);
  return withStateLock(key, async () => {
    await r2Delete(key);
    await r2Delete(legacyKey).catch(() => undefined);
    await releaseStoragePath(userId, key).catch(() => undefined);
    await releaseStoragePath(userId, legacyKey).catch(() => undefined);
    setCached(key, null);
    return true;
  });
}
