"use client";

import { useEffect, useMemo, useState } from "react";
import { NotebookPen, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  addJournalEntry,
  deleteJournalEntry,
  readJournal,
  syncJournal,
  updateJournalEntry,
  type JournalEntry,
} from "@/lib/journal";

/**
 * /journal — the private study journal.
 *
 * Entries are written here, on a topic's Journal tab, or in the app, and all
 * three read the same account-backed `journal` store: the device list renders
 * immediately, then the durable copy merges in.
 */
export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const local = readJournal();
      if (!cancelled) {
        setEntries(local);
        setLoading(false);
      }
      try {
        const result = await syncJournal();
        if (cancelled) return;
        setEntries(result.entries);
        setError(
          result.status === "offline"
            ? "Showing entries saved on this device. They will sync when you are back online."
            : null,
        );
      } catch {
        if (!cancelled) {
          setError("Showing entries saved on this device. Sync is unavailable right now.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) ||
        entry.body.toLowerCase().includes(q) ||
        (entry.topicLabel ?? "").toLowerCase().includes(q),
    );
  }, [entries, query]);

  const resetComposer = () => {
    setTitle("");
    setBody("");
    setEditingId(null);
  };

  const submit = () => {
    if (!body.trim()) return;
    if (editingId) {
      const updated = updateJournalEntry(editingId, { title, body });
      if (updated) setEntries(readJournal());
    } else {
      const created = addJournalEntry({ title, body });
      if (created) setEntries(readJournal());
    }
    resetComposer();
  };

  const startEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setBody(entry.body);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = (id: string) => {
    deleteJournalEntry(id);
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
    if (editingId === id) resetComposer();
  };

  return (
    <div className="container max-w-3xl space-y-6 py-8">
      <header className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <NotebookPen className="h-6 w-6 text-primary" />
          Study Journal
        </h1>
        <p className="text-sm text-muted-foreground">
          Private entries for your own reflections, doubts and revision notes. Only you can read
          them.
        </p>
      </header>

      {error && (
        <div className="rounded-md border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {error}
        </div>
      )}

      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">
              {editingId ? "Edit entry" : "New entry"}
            </h2>
            {editingId && (
              <Button variant="ghost" size="sm" onClick={resetComposer}>
                <X className="mr-1 h-3.5 w-3.5" /> Cancel
              </Button>
            )}
          </div>

          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Title (optional)"
            aria-label="Entry title"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/20"
          />

          <Textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="What did you understand today? What is still unclear?"
            aria-label="Entry body"
            rows={5}
            maxLength={40000}
            className="min-h-[120px] resize-y"
          />

          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-muted-foreground">
              {body.trim().length} characters
            </span>
            <Button onClick={submit} disabled={!body.trim()}>
              {editingId ? (
                <>
                  <Pencil className="mr-1.5 h-3.5 w-3.5" /> Save changes
                </>
              ) : (
                <>
                  <Plus className="mr-1.5 h-3.5 w-3.5" /> Save entry
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search your entries"
          aria-label="Search journal entries"
          className="w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/20"
        />
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading your entries…</p>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <NotebookPen className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <h2 className="text-base font-semibold">
              {entries.length === 0 ? "No entries yet" : "No entries match that search"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {entries.length === 0
                ? "Write your first entry above. It stays private to your account."
                : "Try a different word."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => (
            <Card key={entry.id}>
              <CardContent className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold">{entry.title}</h3>
                    <p className="text-[11px] text-muted-foreground">
                      {new Date(entry.updatedAt).toLocaleString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {entry.topicLabel ? ` · ${entry.topicLabel}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => startEdit(entry)}
                      aria-label={`Edit ${entry.title}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(entry.id)}
                      aria-label={`Delete ${entry.title}`}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                  {entry.body}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
