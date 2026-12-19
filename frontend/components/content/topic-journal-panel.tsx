"use client";

import { useEffect, useState } from "react";
import { Check, NotebookPen, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  addJournalEntry,
  deleteJournalEntry,
  entriesForTopic,
  readJournal,
  syncJournal,
  topicJournalKey,
  type JournalEntry,
} from "@/lib/journal";

/**
 * The topic Journal tab — a real composer scoped to this topic.
 *
 * Entries written here carry the topic key, so they show up on `/journal`
 * tagged with the topic and only here for this topic. Same account-backed store
 * as the journal page and the app, so a reflection written on the phone appears
 * here.
 */
export function TopicJournalPanel({
  classSlug,
  subjectSlug,
  unitId,
  topicSlug,
  topicTitle,
}: {
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  topicSlug: string;
  topicTitle: string;
}) {
  const topicKey = topicJournalKey(classSlug, subjectSlug, unitId, topicSlug);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [body, setBody] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) setEntries(entriesForTopic(topicKey));
    });
    void syncJournal().then(() => {
      if (!cancelled) setEntries(entriesForTopic(topicKey));
    });
    return () => {
      cancelled = true;
    };
  }, [topicKey]);

  const submit = () => {
    if (!body.trim()) return;
    addJournalEntry({
      body,
      topicKey,
      topicLabel: topicTitle,
      title: `${topicTitle} — reflection`,
    });
    setBody("");
    setEntries(readJournal().filter((entry) => entry.topicKey === topicKey));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const remove = (id: string) => {
    deleteJournalEntry(id);
    setEntries((current) => current.filter((entry) => entry.id !== id));
  };

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <NotebookPen className="h-4 w-4 text-primary" />
          Journal · {topicTitle}
        </CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">
          Private reflections for this topic. Only you can read them.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="What clicked for you here? What is still unclear?"
          aria-label={`Journal entry for ${topicTitle}`}
          rows={4}
          maxLength={40000}
          className="min-h-[100px] resize-y"
        />
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-muted-foreground">
            {body.trim().length} characters
          </span>
          <Button onClick={submit} disabled={!body.trim()}>
            {saved ? (
              <>
                <Check className="mr-1.5 h-3.5 w-3.5" /> Saved
              </>
            ) : (
              <>
                <Plus className="mr-1.5 h-3.5 w-3.5" /> Save to journal
              </>
            )}
          </Button>
        </div>

        {entries.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No entries for this topic yet. Everything you write appears on the Journal page too.
          </p>
        ) : (
          <ul className="space-y-2 border-t border-border/70 pt-3">
            {entries.map((entry) => (
              <li key={entry.id} className="rounded-lg border border-border/60 bg-muted/20 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11px] text-muted-foreground">
                    {new Date(entry.createdAt).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => remove(entry.id)}
                    aria-label="Delete this entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{entry.body}</p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}