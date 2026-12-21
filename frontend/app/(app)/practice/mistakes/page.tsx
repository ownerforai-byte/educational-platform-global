"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Brain, Check, FolderPlus, Layers, Play, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth/hooks/use-session";
import {
  ALL_MISTAKE_SUBJECTS,
  deleteWebMistake,
  markWebMistakeResult,
  subscribeWebMistakes,
  type WebMistakeItem,
} from "@/lib/firebase/mistake-bank-sync";
import { recordWebActivity } from "@/lib/firebase/activity-tracker";

const DECKS_KEY = "neb-flashcard-decks:v1";

export default function MistakeBankPage() {
  const { user } = useSession();
  const [items, setItems] = useState<WebMistakeItem[]>([]);
  const [tab, setTab] = useState<"to_fix" | "mastered">("to_fix");
  const [subject, setSubject] = useState<string>("All");
  const [drilling, setDrilling] = useState(false);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillQueue, setDrillQueue] = useState<WebMistakeItem[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [deckName, setDeckName] = useState("Mistake Bank Revision");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeWebMistakes(user?.id, setItems);
    return () => unsub();
  }, [user?.id]);

  const toFix = useMemo(() => items.filter((i) => i.streak < 2), [items]);
  const mastered = useMemo(() => items.filter((i) => i.streak >= 2), [items]);
  const active = tab === "mastered" ? mastered : toFix;

  const subjects = useMemo(() => {
    const extras = Array.from(
      new Set(items.map((i) => i.subject).filter((s) => s && !ALL_MISTAKE_SUBJECTS.includes(s as (typeof ALL_MISTAKE_SUBJECTS)[number]))),
    );
    return ["All", ...ALL_MISTAKE_SUBJECTS, ...extras];
  }, [items]);

  const filtered = useMemo(
    () => (subject === "All" ? active : active.filter((i) => i.subject.toLowerCase() === subject.toLowerCase())),
    [active, subject],
  );

  const handleGrade = (correct: boolean) => {
    const curr = drillQueue[drillIdx];
    if (!curr) return;
    setItems(markWebMistakeResult(user?.id, curr.id, correct));
    void recordWebActivity(user?.id, { minutes: 1, sessions: 1, quizzes: 1, accuracyPct: correct ? 100 : 0 });
    if (drillIdx + 1 >= drillQueue.length) {
      setDrilling(false);
      setDrillQueue([]);
      setDrillIdx(0);
      setRevealed(false);
    } else {
      setDrillIdx((i) => i + 1);
      setRevealed(false);
    }
  };

  const handleSaveToDeck = () => {
    if (!filtered.length || !deckName.trim()) return;
    const now = new Date().toISOString();
    try {
      const raw = window.localStorage.getItem(DECKS_KEY);
      const existing = raw ? JSON.parse(raw) : [];
      const newDeck = {
        id: `deck-${Date.now()}`,
        title: deckName.trim(),
        subject: subject === "All" ? "General" : subject,
        source: "manual",
        createdAt: now,
        updatedAt: now,
        cards: filtered.map((m, idx) => ({
          id: `fc-${Date.now()}-${idx}`,
          front: m.prompt,
          back: m.explanation ? `${m.correctAnswer}\n\n${m.explanation}` : m.correctAnswer,
          createdAt: now,
        })),
      };
      window.localStorage.setItem(DECKS_KEY, JSON.stringify([newDeck, ...(Array.isArray(existing) ? existing : [])]));
      setNotice(`Saved ${newDeck.cards.length} cards to "${newDeck.title}".`);
    } catch {
      // Ignore storage errors.
    }
    setShowSaveModal(false);
  };

  return (
    <div className="min-h-[75vh] rn-page-surface pb-16">
      <div className="bg-gradient-to-b from-[#0E7490] to-[#095873] text-white">
        <div className="container max-w-3xl flex items-center justify-between px-4 py-3.5">
          <button
            type="button"
            onClick={() => (drilling ? setDrilling(false) : window.history.back())}
            className="rounded-full p-2 hover:bg-white/15"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-base font-bold">{drilling ? "Fix Mistakes" : "Mistake Bank"}</h1>
          <button
            type="button"
            onClick={() => (filtered.length > 0 ? setShowSaveModal(true) : undefined)}
            className="rounded-full p-2 hover:bg-white/15"
            aria-label="Save to Flashcards"
          >
            <Layers className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="container max-w-3xl px-4 py-5 space-y-4">
        {drilling && drillQueue[drillIdx] ? (
          <div className="space-y-4">
            <p className="text-xs font-bold text-[#095873]">
              Question {drillIdx + 1} of {drillQueue.length} · {drillQueue[drillIdx].subject} · {drillQueue[drillIdx].streak}/2 streak
            </p>
            <div className="rn-card-elevated rounded-2xl p-5 space-y-3">
              <p className="font-bold text-base">{drillQueue[drillIdx].prompt}</p>
              {revealed && (
                <div className="space-y-2">
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm font-semibold text-emerald-800">
                    Correct Answer: {drillQueue[drillIdx].correctAnswer}
                  </div>
                  {drillQueue[drillIdx].explanation && (
                    <p className="text-xs text-muted-foreground">{drillQueue[drillIdx].explanation}</p>
                  )}
                </div>
              )}
            </div>
            {!revealed ? (
              <Button onClick={() => setRevealed(true)} className="w-full h-12 rounded-xl bg-[#095873] hover:bg-[#084c63] font-bold">
                Reveal Answer
              </Button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={() => handleGrade(false)} className="h-12 rounded-xl border-rose-500 text-rose-700 font-bold">
                  Missed Again
                </Button>
                <Button onClick={() => handleGrade(true)} className="h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-bold">
                  Got It Right!
                </Button>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
                <Brain className="h-6 w-6 text-rose-700" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">2-in-a-Row Mastery Graduation</h2>
                <p className="text-xs text-slate-600">
                  Missed questions from Quizzes, Practicals &amp; Mock Exams auto-save across all subjects here and clear once you answer them right twice in a row.
                </p>
              </div>
            </div>

            {notice && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 flex justify-between items-center">
                <span>{notice}</span>
                <Link href="/srs" className="text-[#095873] underline font-bold">Open Decks</Link>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setTab("to_fix")}
                className={`rounded-xl py-2.5 text-sm font-bold flex items-center justify-center gap-1.5 ${
                  tab === "to_fix" ? "bg-[#DFEDF4] text-slate-900" : "bg-slate-100 text-slate-500"
                }`}
              >
                {tab === "to_fix" && <Check className="h-4 w-4" />} To Fix ({toFix.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("mastered")}
                className={`rounded-xl py-2.5 text-sm font-bold flex items-center justify-center gap-1.5 ${
                  tab === "mastered" ? "bg-[#DFEDF4] text-slate-900" : "bg-slate-100 text-slate-500"
                }`}
              >
                {tab === "mastered" && <Check className="h-4 w-4" />} Mastered ({mastered.length})
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {subjects.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSubject(s)}
                  className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 ${
                    subject === s
                      ? "border-[#095873] bg-sky-50 text-[#095873]"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  {subject === s && <Check className="h-3.5 w-3.5" />} {s}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-[1.4fr_1fr] gap-2.5">
              <Button
                disabled={filtered.length === 0}
                onClick={() => {
                  setDrillQueue(filtered);
                  setDrillIdx(0);
                  setRevealed(false);
                  setDrilling(true);
                }}
                className="h-11 rounded-xl bg-[#095873] hover:bg-[#084c63] font-bold"
              >
                <Play className="mr-1.5 h-4 w-4" /> Fix {filtered.length} {filtered.length === 1 ? "Mistake" : "Mistakes"}
              </Button>
              <Button
                variant="outline"
                disabled={filtered.length === 0}
                onClick={() => setShowSaveModal(true)}
                className="h-11 rounded-xl border-[#095873]/60 text-[#095873] font-bold"
              >
                <Layers className="mr-1.5 h-4 w-4" /> Flashcards
              </Button>
            </div>

            {filtered.length === 0 ? (
              <div className="rn-card-elevated rounded-2xl p-8 text-center space-y-1">
                <p className="font-bold text-sm">
                  {tab === "mastered" ? "No mastered questions yet" : "No mistakes recorded yet"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Wrong answers from any subject or practical quiz automatically appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((item) => (
                  <article key={item.id} className="rn-card-elevated rounded-2xl p-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-sky-100 text-[#095873] px-2.5 py-0.5 text-[11px] font-bold">
                        {item.subject}
                      </span>
                      <span className="text-xs text-muted-foreground flex-1">{item.source}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          item.streak >= 2
                            ? "bg-emerald-100 text-emerald-700"
                            : item.streak === 1
                              ? "bg-amber-100 text-amber-700"
                              : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {item.streak >= 2 ? "2/2 Mastered" : `${item.streak}/2 streak`}
                      </span>
                      <button
                        type="button"
                        onClick={() => setItems(deleteWebMistake(user?.id, item.id))}
                        className="p-1 text-slate-400 hover:text-rose-600"
                        aria-label="Delete mistake"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <h3 className="text-sm font-bold leading-snug">{item.prompt}</h3>
                    <p className="text-sm font-semibold text-emerald-700">Correct Answer: {item.correctAnswer}</p>
                    {item.explanation && <p className="text-xs text-muted-foreground">{item.explanation}</p>}
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 p-5 space-y-4 shadow-xl">
            <h3 className="text-base font-bold">
              Save {filtered.length} {filtered.length === 1 ? "card" : "cards"} to My Decks
            </h3>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">New deck name</label>
              <input
                type="text"
                value={deckName}
                onChange={(e) => setDeckName(e.target.value)}
                className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3.5 py-3 text-sm outline-none focus:ring-2 focus:ring-[#095873]"
              />
            </div>
            <div className="flex gap-2.5">
              <Button variant="outline" onClick={() => setShowSaveModal(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button
                disabled={!deckName.trim()}
                onClick={handleSaveToDeck}
                className="flex-1 h-11 rounded-xl bg-[#095873] hover:bg-[#084c63] font-bold"
              >
                <FolderPlus className="mr-1.5 h-4 w-4" /> Create new deck
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
