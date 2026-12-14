/**
 * Bookmarks — the ONE personal store behind both surfaces.
 *
 * Why this exists instead of the old `/api/bookmarks` table: that controller
 * joins a `resources` table that no migration ever created, so every save was
 * rejected and every list came back empty. Nothing could be bookmarked on the
 * website at all (there was no save button anywhere), and the app's saves went
 * to a device-local store that never left the phone.
 *
 * This store rides the already-deployed `user_state` table (migration 013) via
 * `syncJsonNamespace`, which gives it — for free — the account-backed durable
 * copy, the offline queue, the version/CAS conflict handling, and the
 * account-scoped keys that stop one student's bookmarks landing in another's
 * session. No new table, no migration to run.
 *
 * Rendering rule (same as personal notes): localStorage is the render source,
 * the server row is the durable cross-device copy. A save is instant and never
 * blocks on the network.
 */
import { key } from "@/lib/scoped-storage";
import { scheduleNamespacePush, syncJsonNamespace } from "@/lib/state/user-state";

/** Sanctioned `user_state` namespace for bookmarks. */
export const BOOKMARKS_NAMESPACE = "bookmarks";

/** Local cache key (account-scoped through `key()`). */
const STORE_KEY = "neb-bookmarks:v1";

/**
 * One saved item.
 *
 * `id` is the stable identity used for de-duplication and toggling — a topic
 * route, a unit route, a PYQ id. `href` is where the row opens; `title` and
 * `subtitle` are what the list shows. `kind` only picks the icon.
 */
export interface BookmarkItem {
  id: string;
  title: string;
  subtitle?: string | null;
  href: string;
  kind?: "topic" | "unit" | "pyq" | "lab" | "resource" | "other";
  savedAt: string;
}

export interface BookmarkInput {
  id: string;
  title: string;
  href: string;
  subtitle?: string | null;
  kind?: BookmarkItem["kind"];
}

/** Newest first, and never a duplicate id. */
export function normalizeBookmarks(value: unknown): BookmarkItem[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const items: BookmarkItem[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const row = raw as Record<string, unknown>;
    const id = typeof row.id === "string" ? row.id.trim() : "";
    if (!id || seen.has(id)) continue;
    seen.add(id);
    items.push({
      id,
      title: typeof row.title === "string" && row.title.trim() ? row.title.trim() : "Saved item",
      subtitle: typeof row.subtitle === "string" && row.subtitle.trim() ? row.subtitle.trim() : null,
      href: typeof row.href === "string" ? row.href : "",
      kind: (typeof row.kind === "string" ? row.kind : "other") as BookmarkItem["kind"],
      savedAt: typeof row.savedAt === "string" ? row.savedAt : new Date(0).toISOString(),
    });
  }
  return items.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

export function readBookmarks(): BookmarkItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key(STORE_KEY));
    return normalizeBookmarks(raw ? JSON.parse(raw) : []);
  } catch {
    return [];
  }
}

export function writeBookmarks(items: BookmarkItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key(STORE_KEY), JSON.stringify(normalizeBookmarks(items)));
  } catch {
    /* storage full or blocked — the in-memory list still renders */
  }
}

export function isBookmarked(id: string): boolean {
  return readBookmarks().some((item) => item.id === id);
}

/**
 * Add or remove one item. Returns the NEW saved state (true = now saved).
 *
 * The local write is immediate; the durable push is fire-and-forget so a slow
 * network never makes the button feel broken.
 */
export function toggleBookmark(input: BookmarkInput): boolean {
  const items = readBookmarks();
  const existing = items.some((item) => item.id === input.id);
  const next = existing
    ? items.filter((item) => item.id !== input.id)
    : [
        {
          id: input.id,
          title: input.title,
          subtitle: input.subtitle ?? null,
          href: input.href,
          kind: input.kind ?? "other",
          savedAt: new Date().toISOString(),
        },
        ...items,
      ];
  writeBookmarks(next);
  // Background: pull the account copy so a save made on ANOTHER device is not
  // overwritten by this push. The local write already happened, so a slow or
  // failed pull never affects the click.
  void syncBookmarks()
    .then((result) => {
      // Re-assert the just-made change on top of the merge: the user's click is
      // the newest intent and must survive a pull that raced it.
      const after = readBookmarks();
      const present = after.some((row) => row.id === input.id);
      if (present === existing) {
        writeBookmarks(next);
        scheduleNamespacePush(BOOKMARKS_NAMESPACE, next);
      }
    })
    .catch(() => {
      /* offline: the queued push carries it when the connection returns */
    });
  return !existing;
}

export function removeBookmark(id: string): void {
  const next = readBookmarks().filter((item) => item.id !== id);
  writeBookmarks(next);
  scheduleNamespacePush(BOOKMARKS_NAMESPACE, next);
}

/**
 * Merge two lists by id, newest `savedAt` winning. A removal is represented by
 * absence, so an item deleted on one device is not resurrected by an older
 * remote copy: the newer list simply does not contain it.
 */
export function mergeBookmarks(local: BookmarkItem[], remote: BookmarkItem[]): BookmarkItem[] {
  const byId = new Map<string, BookmarkItem>();
  for (const item of [...remote, ...local]) {
    const existing = byId.get(item.id);
    if (!existing || item.savedAt > existing.savedAt) byId.set(item.id, item);
  }
  return [...byId.values()].sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

/**
 * Pull the durable copy, merge it with this device's list, and push the result.
 * Safe on mount, on reconnect, and when the tab becomes visible.
 */
export async function syncBookmarks(): Promise<{
  changed: boolean;
  status: "synced" | "guest" | "offline" | "conflict";
  bookmarks: BookmarkItem[];
}> {
  const result = await syncJsonNamespace<BookmarkItem[]>(
    BOOKMARKS_NAMESPACE,
    readBookmarks,
    writeBookmarks,
    (local, remote) => mergeBookmarks(local, normalizeBookmarks(remote)),
  );
  return {
    changed: result.changed,
    status: result.status,
    bookmarks: normalizeBookmarks(result.value),
  };
}
