"use client";

import { useState, useSyncExternalStore } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  isBookmarked,
  toggleBookmark,
  type BookmarkInput,
} from "@/lib/bookmarks";

const EMPTY_SUB = () => () => {};

/**
 * One-tap save control for a content page.
 *
 * Reads the device list on mount (instant, no network) and toggles it. The
 * durable sync deliberately does NOT run here: a button that fired a network
 * read on every topic page would be a surprise request on a document view, and
 * it competes with the page's own content fetches. The bookmarks page and the
 * Android screen own the pull; a toggle pushes its own change immediately.
 *
 * Signed-out visitors can still save: the store is account-scoped when a
 * session exists and device-scoped otherwise, so nothing is lost and nothing
 * leaks into another account later.
 */
export function BookmarkButton({
  item,
  className,
  label = true,
}: {
  item: BookmarkInput;
  className?: string;
  label?: boolean;
}) {
  const ready = useSyncExternalStore(EMPTY_SUB, () => true, () => false);
  const [override, setOverride] = useState<{ id: string; saved: boolean } | null>(null);
  const saved = ready
    ? (override && override.id === item.id ? override.saved : isBookmarked(item.id))
    : false;

  const onClick = () => {
    setOverride({ id: item.id, saved: toggleBookmark(item) });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${item.title} from bookmarks` : `Bookmark ${item.title}`}
      title={saved ? "Saved — click to remove" : "Save to bookmarks"}
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
        saved
          ? "border-[#D2223D]/40 bg-[#D2223D]/10 text-[#D2223D]"
          : "border-slate-300 bg-white/70 text-slate-600 hover:border-[#D2223D]/40 hover:text-[#D2223D]",
        !ready && "opacity-60",
        className,
      )}
    >
      {saved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
      {label ? (saved ? "Saved" : "Save") : null}
    </button>
  );
}
