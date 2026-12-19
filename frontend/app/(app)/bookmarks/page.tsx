"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, BookOpen, FlaskConical, HelpCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  readBookmarks,
  removeBookmark,
  syncBookmarks,
  type BookmarkItem,
} from "@/lib/bookmarks";

/**
 * /bookmarks — everything this account saved, from the website or the app.
 *
 * Reads the device list immediately (so the page never sits on a spinner while
 * the network is slow), then syncs the durable copy and re-renders if another
 * device added or removed something.
 */
export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const local = readBookmarks();
      if (!cancelled) {
        setBookmarks(local);
        setIsLoading(false);
      }
      try {
        const result = await syncBookmarks();
        if (cancelled) return;
        setBookmarks(result.bookmarks);
        if (result.status === "offline") {
          setError("Showing bookmarks saved on this device. They will sync when you are back online.");
        } else {
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError("Showing bookmarks saved on this device. Sync is unavailable right now.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDelete = (id: string) => {
    removeBookmark(id);
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  if (isLoading) {
    return (
      <div className="container max-w-4xl py-8 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="prose-fluid-h2 tracking-tight flex items-center gap-2">
          <Bookmark className="h-6 w-6 text-primary" />
          Bookmarks
        </h1>
        <p className="prose-fluid-body text-muted-foreground">
          Notes, chapters and questions you saved — on this device and your account.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {error}
        </div>
      )}

      {bookmarks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Bookmark className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h2 className="prose-fluid-h4">No bookmarks yet</h2>
            <p className="prose-fluid-body text-muted-foreground mt-1">
              Open any topic note and tap Save — it lands here, on the website and in the app.
            </p>
            <Link href="/notes">
              <Button className="mt-4">Browse Notes</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {bookmarks.map((bookmark) => {
            const Icon =
              bookmark.kind === "lab"
                ? FlaskConical
                : bookmark.kind === "pyq"
                  ? HelpCircle
                  : BookOpen;
            return (
              <Card key={bookmark.id}>
                <CardContent className="flex items-center justify-between gap-3 p-4">
                  <Link
                    href={bookmark.href || "#"}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{bookmark.title}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {bookmark.subtitle || bookmark.kind || "saved item"}
                      </p>
                    </div>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(bookmark.id)}
                    aria-label={`Remove ${bookmark.title} from bookmarks`}
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
