/**
 * Study Journal — the one private-entries store behind `/journal`, the topic
 * Journal tab, and the Android screen.
 *
 * Same architecture as bookmarks (`lib/bookmarks.ts`): the durable copy lives in
 * the deployed `user_state` table under the `journal` namespace, localStorage is
 * the instant render source, and `syncJsonNamespace` supplies the offline queue,
 * version/CAS handling and account-scoped keys.
 *
 * Entries are private to the account that wrote them. They are never published,
 * never indexed, and never mixed between accounts: the namespace is per-user on
 * the server and the local key is account-scoped.
 */
import { key } from "@/lib/scoped-storage";
import { scheduleNamespacePush, syncJsonNamespace } from "@/lib/state/user-state";

/** Sanctioned `user_state` namespace for journal entries. */
export const JOURNAL_NAMESPACE = "journal";

const STORE_KEY = "neb-journal:v1";

/**
 * One journal entry.
 *
 * `topicKey` ties an entry to a topic (so the topic Journal tab can show just
 * that topic's reflections); it is null for a free-standing daily entry.
 */
export interface JournalEntry {
  id: string;
  title: string;
  body: string;
  /** `topic:<class>:<subject>:<unit>:<topic>` or null for a loose entry. */
  topicKey: string | null;
  /** Human label shown in the topic tab, e.g. "Motion in a Straight Line". */
  topicLabel: string | null;
  mood?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JournalDraft {
  title: string;
  body: string;
  topicKey?: string | null;
  topicLabel?: string | null;
  mood?: string | null;
}

const MAX_ENTRIES = 2000;
const MAX_BODY = 40_000;

/** Trim, bound, and de-duplicate an entry list, newest first. */
export function normalizeJournal(value: unknown): JournalEntry[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: JournalEntry[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const row = raw as Record<string, unknown>;
    const id = typeof row.id === "string" ? row.id.trim() : "";
    const body = typeof row.body === "string" ? row.body : "";
    if (!id || seen.has(id) || !body.trim()) continue;
    seen.add(id);
    out.push({
      id,
      title: typeof row.title === "string" && row.title.trim() ? row.title.trim() : "Untitled entry",
      body: body.slice(0, MAX_BODY),
      topicKey: typeof row.topicKey === "string" && row.topicKey ? row.topicKey : null,
      topicLabel: typeof row.topicLabel === "string" && row.topicLabel ? row.topicLabel : null,
      mood: typeof row.mood === "string" && row.mood ? row.mood : null,
      createdAt: typeof row.createdAt === "string" ? row.createdAt : new Date(0).toISOString(),
      updatedAt:
        typeof row.updatedAt === "string"
          ? row.updatedAt
          : typeof row.createdAt === "string"
            ? row.createdAt
            : new Date(0).toISOString(),
    });
  }
  return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, MAX_ENTRIES);
}

export function readJournal(): JournalEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key(STORE_KEY));
    return normalizeJournal(raw ? JSON.parse(raw) : []);
  } catch {
    return [];
  }
}

export function writeJournal(entries: JournalEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key(STORE_KEY), JSON.stringify(normalizeJournal(entries)));
  } catch {
    /* storage full or blocked — the in-memory list still renders */
  }
}

/** Stable key for a topic, shared by the topic tab and the journal page. */
export function topicJournalKey(
  classSlug: string,
  subjectSlug: string,
  unitId: string,
  topicSlug: string,
): string {
  return `topic:${classSlug}:${subjectSlug}:${unitId}:${topicSlug}`;
}

export function entriesForTopic(topicKey: string): JournalEntry[] {
  return readJournal().filter((entry) => entry.topicKey === topicKey);
}

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `j-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Create an entry. Returns the saved row, or null when the body was empty. */
export function addJournalEntry(draft: JournalDraft): JournalEntry | null {
  const body = (draft.body ?? "").trim().slice(0, MAX_BODY);
  if (!body) return null;
  const now = new Date().toISOString();
  const entry: JournalEntry = {
    id: newId(),
    title: (draft.title ?? "").trim() || body.slice(0, 60),
    body,
    topicKey: draft.topicKey?.trim() || null,
    topicLabel: draft.topicLabel?.trim() || null,
    mood: draft.mood?.trim() || null,
    createdAt: now,
    updatedAt: now,
  };
  const next = normalizeJournal([entry, ...readJournal()]);
  writeJournal(next);
  scheduleNamespacePush(JOURNAL_NAMESPACE, next);
  return entry;
}

/** Edit an existing entry. Returns the updated row, or null if it is gone. */
export function updateJournalEntry(
  id: string,
  patch: Partial<Pick<JournalEntry, "title" | "body" | "mood">>,
): JournalEntry | null {
  const entries = readJournal();
  const current = entries.find((entry) => entry.id === id);
  if (!current) return null;
  const body = patch.body !== undefined ? patch.body.trim().slice(0, MAX_BODY) : current.body;
  if (!body) return null;
  const updated: JournalEntry = {
    ...current,
    body,
    title:
      patch.title !== undefined
        ? patch.title.trim() || body.slice(0, 60)
        : current.title,
    mood: patch.mood !== undefined ? patch.mood?.trim() || null : current.mood,
    updatedAt: new Date().toISOString(),
  };
  const next = normalizeJournal(entries.map((entry) => (entry.id === id ? updated : entry)));
  writeJournal(next);
  scheduleNamespacePush(JOURNAL_NAMESPACE, next);
  return updated;
}

export function deleteJournalEntry(id: string): void {
  const next = readJournal().filter((entry) => entry.id !== id);
  writeJournal(next);
  scheduleNamespacePush(JOURNAL_NAMESPACE, next);
}

/**
 * Union by id, newest `updatedAt` winning. A deletion is absence, so an entry
 * removed on one device is not resurrected by an older copy.
 */
export function mergeJournal(local: JournalEntry[], remote: JournalEntry[]): JournalEntry[] {
  const byId = new Map<string, JournalEntry>();
  for (const entry of [...remote, ...local]) {
    const existing = byId.get(entry.id);
    if (!existing || entry.updatedAt > existing.updatedAt) byId.set(entry.id, entry);
  }
  return normalizeJournal([...byId.values()]);
}

/** Pull the durable copy, merge, and push the result. Safe on mount/reconnect. */
export async function syncJournal(): Promise<{
  changed: boolean;
  status: "synced" | "guest" | "offline" | "conflict";
  entries: JournalEntry[];
}> {
  const result = await syncJsonNamespace<JournalEntry[]>(
    JOURNAL_NAMESPACE,
    readJournal,
    writeJournal,
    (local, remote) => mergeJournal(local, normalizeJournal(remote)),
  );
  return {
    changed: result.changed,
    status: result.status,
    entries: normalizeJournal(result.value),
  };
}