"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  FolderPlus,
  Layers,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ComingSoon } from "@/components/content/coming-soon";
import {
  buildCards,
  dueQueue,
  isoDay,
  readSrsStore,
  sm2,
  writeSrsStore,
  type SrsCard,
  type SrsQuality,
  type SrsStore,
} from "@/lib/srs";
import { listGoalSubjects } from "@/lib/study-goals";
import { SYLLABUS } from "@/lib/core/syllabus";
import { generateQuestions } from "@/lib/api/ai";
import { useSession } from "@/features/auth/hooks/use-session";
import { recordWebActivity } from "@/lib/firebase/activity-tracker";
import { useStudyGoals } from "./use-study-goals";
import { useSubjectBank } from "./use-subject-bank";
import { SubjectSelect } from "./subject-select";

const DECKS_KEY = "neb-flashcard-decks:v1";

const FLASHCARD_SUBJECTS = [
  "General",
  "Physics",
  "Chemistry",
  "Biology",
  "Mathematics",
  "English",
  "Nepali",
  "Computer Science",
] as const;

const FLASHCARD_COUNTS = [5, 10, 15, 20] as const;

const GRADES: Array<{ q: SrsQuality; label: string; cls: string }> = [
  { q: 1, label: "Again", cls: "border-red-300 bg-red-50 text-red-700 hover:bg-red-100" },
  { q: 3, label: "Hard", cls: "border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100" },
  { q: 4, label: "Good", cls: "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100" },
  { q: 5, label: "Easy", cls: "border-sky-300 bg-sky-50 text-sky-700 hover:bg-sky-100" },
];

interface FlashcardCardItem {
  id: string;
  front: string;
  back: string;
  createdAt: string;
}

interface FlashcardDeckItem {
  id: string;
  title: string;
  subject: string;
  cards: FlashcardCardItem[];
  createdAt: string;
  updatedAt: string;
  source: "manual" | "ai" | "offline_notes";
}

function readDecks(): FlashcardDeckItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DECKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeDecks(decks: FlashcardDeckItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DECKS_KEY, JSON.stringify(decks));
  } catch {
    // Ignore storage quota errors in private mode.
  }
}

function subjectSlug(label: string): string {
  const clean = label.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (["physics", "chemistry", "biology", "mathematics", "english", "nepali", "computer-science"].includes(clean)) {
    return clean;
  }
  return "physics";
}

function extractFallbackCards(text: string, subject: string, count: number): FlashcardCardItem[] {
  const now = new Date().toISOString();
  const lines = text
    .split("\n")
    .map((l) => l.trim().replace(/^[-*•]\s*/, ""))
    .filter((l) => l.length >= 8);
  const out: FlashcardCardItem[] = [];
  for (const line of lines) {
    if (out.length >= count) break;
    const sepMatch = line.match(/^([^:—\-]{2,80})(: | — | - )(.{4,})$/);
    if (sepMatch) {
      const term = sepMatch[1].trim();
      out.push({
        id: `fc-${Date.now()}-${out.length}`,
        front: term.endsWith("?") ? term : `What is ${term}?`,
        back: sepMatch[3].trim(),
        createdAt: now,
      });
    }
  }
  if (out.length === 0 && text.trim()) {
    const snippet = text.trim().slice(0, 120);
    out.push({
      id: `fc-${Date.now()}-0`,
      front: `Key concept (${subject}): ${snippet}`,
      back: `Review definitions, formulas, and exam applications for ${snippet}.`,
      createdAt: now,
    });
  }
  return out.slice(0, count);
}

/** /srs: My Flashcard Decks hub, Create Deck modal, AI Generator, and Subject Bank SM-2 queue. */
export function SrsView() {
  const { goals } = useStudyGoals();
  const fallback = listGoalSubjects()[0]?.key ?? "";
  const [picked, setPicked] = useState<string | null>(null);
  const subjectKey = picked ?? goals.subjects[0] ?? fallback;
  const { bank, loading, failed } = useSubjectBank(subjectKey || null);
  const { user } = useSession();
  const [store, setStore] = useState<SrsStore>({});
  const [decks, setDecks] = useState<FlashcardDeckItem[]>([]);
  const [screenMode, setScreenMode] = useState<"decks" | "generator" | "deck_study" | "subject_bank">("decks");
  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  // Create Deck modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newDeckTitle, setNewDeckTitle] = useState("");
  const [newDeckSubject, setNewDeckSubject] = useState<string>("General");

  // Add Card modal state
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [cardFront, setCardFront] = useState("");
  const [cardBack, setCardBack] = useState("");

  // Generator state
  const [genNotes, setGenNotes] = useState("");
  const [genSubject, setGenSubject] = useState<string>("General");
  const [genCount, setGenCount] = useState<number>(10);
  const [genCustomizeOpen, setGenCustomizeOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [showChapterPicker, setShowChapterPicker] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setStore(readSrsStore());
    setDecks(readDecks());
  }, []);

  const today = isoDay(new Date());
  const cards = useMemo(() => (bank ? buildCards(subjectKey, bank) : []), [bank, subjectKey]);
  const queue = useMemo(() => dueQueue(cards, store, today), [cards, store, today]);
  const current = queue.due[0] ?? queue.fresh[0] ?? null;

  const activeDeck = useMemo(
    () => (activeDeckId ? decks.find((d) => d.id === activeDeckId) ?? null : null),
    [activeDeckId, decks],
  );
  const activeDeckSrsCards = useMemo<SrsCard[]>(
    () =>
      activeDeck
        ? activeDeck.cards.map((c) => ({
            id: `deck:${activeDeck.id}:${c.id}`,
            subjectKey: `deck/${activeDeck.id}`,
            kind: "concept",
            front: c.front,
            back: c.back,
          }))
        : [],
    [activeDeck],
  );
  const activeDeckQueue = useMemo(
    () => dueQueue(activeDeckSrsCards, store, today),
    [activeDeckSrsCards, store, today],
  );
  const activeDeckCurrent = activeDeckQueue.due[0] ?? activeDeckQueue.fresh[0] ?? null;

  const chapterList = useMemo(() => {
    const rows: Array<{ title: string; subject: string; body: string }> = [];
    for (const cls of SYLLABUS.slice(0, 2)) {
      for (const subj of cls.subjects.slice(0, 6)) {
        for (const unit of subj.units) {
          rows.push({
            title: unit.title,
            subject: subj.name,
            body: `Chapter: ${unit.title} (${subj.name}, ${cls.name})\nTopics: ${unit.topics.join(", ")}`,
          });
        }
      }
    }
    return rows;
  }, []);

  const saveDecks = (next: FlashcardDeckItem[]) => {
    setDecks(next);
    writeDecks(next);
  };

  const gradeCard = (cardId: string, q: SrsQuality) => {
    const next = { ...store, [cardId]: sm2(store[cardId], q, today) };
    setStore(next);
    writeSrsStore(next);
    void recordWebActivity(user?.id, { minutes: 2, sessions: 1, flashcards: 1 });
    setRevealed(false);
  };

  const handleCreateDeck = () => {
    const title = newDeckTitle.trim();
    if (!title) return;
    const now = new Date().toISOString();
    const deck: FlashcardDeckItem = {
      id: `deck-${Date.now()}`,
      title,
      subject: newDeckSubject,
      cards: [],
      createdAt: now,
      updatedAt: now,
      source: "manual",
    };
    saveDecks([deck, ...decks]);
    setNewDeckTitle("");
    setShowCreateModal(false);
    setActiveDeckId(deck.id);
    setScreenMode("deck_study");
    setShowAddCardModal(true);
    setRevealed(false);
  };

  const handleAddCard = () => {
    if (!activeDeck || !cardFront.trim() || !cardBack.trim()) return;
    const now = new Date().toISOString();
    const newCard: FlashcardCardItem = {
      id: `fc-${Date.now()}`,
      front: cardFront.trim(),
      back: cardBack.trim(),
      createdAt: now,
    };
    saveDecks(
      decks.map((d) =>
        d.id === activeDeck.id ? { ...d, cards: [...d.cards, newCard], updatedAt: now } : d,
      ),
    );
    setCardFront("");
    setCardBack("");
  };

  const handleDeleteDeck = (deckId: string) => {
    saveDecks(decks.filter((d) => d.id !== deckId));
    if (activeDeckId === deckId) {
      setActiveDeckId(null);
      setScreenMode("decks");
    }
  };

  const handleGenerate = async () => {
    const notes = genNotes.trim();
    if (!notes || generating) return;
    setGenerating(true);
    setGenError(null);
    setNotice(null);
    try {
      let generatedCards: FlashcardCardItem[] = [];
      let source: FlashcardDeckItem["source"] = "ai";
      try {
        const res = await generateQuestions({
          classSlug: "class-11-notes",
          subjectSlug: subjectSlug(genSubject),
          topic: notes.slice(0, 1800),
          difficulty: "intermediate",
          count: genCount,
          format: "short-answer",
        });
        const now = new Date().toISOString();
        generatedCards = (res.questions ?? [])
          .filter((q) => q.prompt?.trim())
          .map((q, idx) => ({
            id: `fc-${Date.now()}-${idx}`,
            front: q.prompt.trim(),
            back: q.modelAnswer?.trim() || q.explanation?.trim() || "Review this concept in your notes.",
            createdAt: now,
          }));
      } catch {
        if (notes.length >= 60) {
          generatedCards = extractFallbackCards(notes, genSubject, genCount);
          source = "offline_notes";
          setNotice("Generated offline from your notes.");
        } else {
          throw new Error("Could not generate flashcards right now. Add a little more note text and try again.");
        }
      }
      if (generatedCards.length === 0) {
        generatedCards = extractFallbackCards(notes, genSubject, genCount);
        source = "offline_notes";
      }
      const firstLine = notes.split("\n").find((l) => l.trim())?.replace(/^Chapter:\s*/, "").trim() ?? "";
      const now = new Date().toISOString();
      const deck: FlashcardDeckItem = {
        id: `deck-${Date.now()}`,
        title: firstLine.slice(0, 42) || `${genSubject} Flashcards`,
        subject: genSubject,
        cards: generatedCards,
        createdAt: now,
        updatedAt: now,
        source,
      };
      saveDecks([deck, ...decks]);
      setActiveDeckId(deck.id);
      setGenNotes("");
      setScreenMode("deck_study");
      setRevealed(false);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : "Could not generate flashcards right now.");
    } finally {
      setGenerating(false);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setGenNotes((prev) => (prev.trim() ? `${prev}\n${text.trim()}` : text.trim()));
      }
    } catch {
      // Clipboard API may be blocked in non-HTTPS contexts.
    }
  };

  const headerTitle =
    screenMode === "generator"
      ? "Flashcard Generator"
      : screenMode === "deck_study"
        ? activeDeck?.title ?? "Flashcards"
        : screenMode === "subject_bank"
          ? "Subject Bank Cards"
          : "My Flashcard Decks";

  const headerSubtitle =
    screenMode === "generator"
      ? "Turn notes into study cards"
      : screenMode === "deck_study"
        ? activeDeck?.subject ?? "Study deck"
        : screenMode === "subject_bank"
          ? "Spaced repetition from notes & PYQs"
          : "Review cards before you forget them";

  return (
    <div className="min-h-[75vh] rn-page-surface pb-24">
      {/* Branded deep-teal header matching the reference screenshots */}
      <div className="bg-gradient-to-b from-[#1A7EA8] to-[#0E6A92] text-white shadow-sm">
        <div className="container max-w-3xl flex items-center justify-between px-4 py-3.5">
          <button
            type="button"
            onClick={() => (screenMode === "decks" ? window.history.back() : setScreenMode("decks"))}
            className="rounded-full p-2 hover:bg-white/15 transition"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="text-center min-w-0 px-2">
            <h1 className="text-base font-bold leading-tight truncate">{headerTitle}</h1>
            <p className="text-xs text-white/85 truncate">{headerSubtitle}</p>
          </div>
          <div className="flex items-center gap-1">
            {screenMode === "decks" && (
              <>
                <button
                  type="button"
                  onClick={() => setScreenMode("generator")}
                  className="rounded-full p-2 hover:bg-white/15 transition"
                  aria-label="Generate with AI"
                >
                  <Sparkles className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="rounded-full p-2 hover:bg-white/15 transition"
                  aria-label="Create deck"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </>
            )}
            {screenMode === "deck_study" && activeDeck && (
              <button
                type="button"
                onClick={() => setShowAddCardModal(true)}
                className="rounded-full p-2 hover:bg-white/15 transition"
                aria-label="Add card"
              >
                <Plus className="h-5 w-5" />
              </button>
            )}
            {screenMode !== "decks" && screenMode !== "deck_study" && <div className="w-9" />}
          </div>
        </div>
      </div>

      <div className="container max-w-3xl px-4 py-6 space-y-5">
        {screenMode === "decks" && (
          <>
            {decks.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-16 px-4">
                <div className="h-20 w-20 rounded-full bg-[#E6F1F6] flex items-center justify-center mb-5">
                  <Layers className="h-9 w-9 text-[#1B7AA3]" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  No flashcard decks yet
                </h2>
                <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                  Build your own flashcards manually or generate a deck from your notes with AI.
                </p>
                <div className="mt-6 flex flex-col gap-3 w-full max-w-[220px]">
                  <Button
                    onClick={() => setShowCreateModal(true)}
                    className="rounded-xl bg-[#1B7AA3] hover:bg-[#14658A] text-white h-11 font-semibold"
                  >
                    <Plus className="mr-1.5 h-4 w-4" /> Create Deck
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setScreenMode("generator")}
                    className="rounded-xl border-[#1B7AA3] text-[#1B7AA3] hover:bg-[#E6F1F6] h-11 font-semibold"
                  >
                    <Plus className="mr-1.5 h-4 w-4" /> Generate with AI
                  </Button>
                </div>
                <button
                  type="button"
                  onClick={() => setScreenMode("subject_bank")}
                  className="mt-5 text-xs font-medium text-slate-500 hover:text-[#1B7AA3] transition"
                >
                  Browse Subject Bank Cards →
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex gap-2.5">
                  <Button
                    variant="outline"
                    onClick={() => setScreenMode("generator")}
                    className="flex-1 rounded-xl border-[#1B7AA3]/40 bg-[#E6F1F6] text-[#1B7AA3] hover:bg-[#d8eaf2]"
                  >
                    <Sparkles className="mr-1.5 h-4 w-4" /> AI Generator
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setScreenMode("subject_bank")}
                    className="flex-1 rounded-xl"
                  >
                    <Layers className="mr-1.5 h-4 w-4" /> Subject Bank
                  </Button>
                </div>

                {decks.map((d) => {
                  const srsItems: SrsCard[] = d.cards.map((c) => ({
                    id: `deck:${d.id}:${c.id}`,
                    subjectKey: `deck/${d.id}`,
                    kind: "concept",
                    front: c.front,
                    back: c.back,
                  }));
                  const q = dueQueue(srsItems, store, today);
                  return (
                    <Card
                      key={d.id}
                      className="rn-card-elevated cursor-pointer hover:border-[#1B7AA3]/50 transition"
                      onClick={() => {
                        setActiveDeckId(d.id);
                        setScreenMode("deck_study");
                        setRevealed(false);
                      }}
                    >
                      <CardContent className="p-4 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-[#E6F1F6] flex items-center justify-center shrink-0">
                          {d.source === "ai" ? (
                            <Sparkles className="h-5 w-5 text-[#1B7AA3]" />
                          ) : (
                            <Layers className="h-5 w-5 text-[#1B7AA3]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-sm truncate">{d.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {d.subject} · {d.cards.length} {d.cards.length === 1 ? "card" : "cards"}
                            {q.due.length > 0 ? ` · ${q.due.length} due` : ""}
                            {q.fresh.length > 0 ? ` · ${q.fresh.length} new` : ""}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteDeck(d.id);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                          aria-label="Delete deck"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="fixed bottom-6 right-6 inline-flex items-center gap-2 rounded-2xl bg-[#1B7AA3] hover:bg-[#14658A] text-white px-5 py-3.5 text-sm font-bold shadow-lg transition z-30"
            >
              <Plus className="h-4 w-4" /> New Deck
            </button>
          </>
        )}

        {screenMode === "generator" && (
          <div className="space-y-4">
            <Card className="rn-card-elevated rounded-2xl">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#1B7AA3] font-bold text-base">
                    <Layers className="h-4 w-4" />
                    Your Notes / Topic
                  </div>
                  <button
                    type="button"
                    onClick={handlePaste}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6F1F6] px-3 py-1.5 text-xs font-semibold text-[#1B7AA3] hover:bg-[#d8eaf2] transition"
                  >
                    <ClipboardPaste className="h-3.5 w-3.5" /> Paste
                  </button>
                </div>

                <textarea
                  value={genNotes}
                  onChange={(e) => {
                    setGenNotes(e.target.value);
                    setGenError(null);
                  }}
                  placeholder="Notes or topic"
                  rows={6}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-900 px-3.5 py-3 text-sm outline-none focus:border-[#1B7AA3] focus:ring-2 focus:ring-[#1B7AA3]/20"
                />

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowChapterPicker((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#1B7AA3]/25 bg-[#E6F1F6] px-3.5 py-2 text-xs font-semibold text-[#1B7AA3] hover:bg-[#d8eaf2] transition"
                  >
                    <BookOpen className="h-4 w-4" /> Pick App Chapter
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const localNotes = window.localStorage.getItem("neb-my-notes:v1");
                      if (localNotes) {
                        setGenNotes((prev) => prev || localNotes.slice(0, 1500));
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-[#1B7AA3] hover:bg-slate-50 transition"
                  >
                    <Check className="h-4 w-4" /> Downloads
                  </button>
                </div>

                {showChapterPicker && (
                  <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-2 space-y-1">
                    {chapterList.slice(0, 24).map((ch) => (
                      <button
                        key={`${ch.subject}-${ch.title}`}
                        type="button"
                        onClick={() => {
                          setGenNotes(ch.body);
                          if (FLASHCARD_SUBJECTS.includes(ch.subject as (typeof FLASHCARD_SUBJECTS)[number])) {
                            setGenSubject(ch.subject);
                          }
                          setShowChapterPicker(false);
                        }}
                        className="w-full text-left rounded-lg px-3 py-2 hover:bg-white transition"
                      >
                        <div className="text-xs font-semibold">{ch.title}</div>
                        <div className="text-[11px] text-[#1B7AA3]">{ch.subject}</div>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rn-card-elevated rounded-2xl">
              <CardContent className="p-4 space-y-3">
                <button
                  type="button"
                  onClick={() => setGenCustomizeOpen((v) => !v)}
                  className="w-full flex items-center justify-between text-sm font-semibold"
                >
                  <span className="inline-flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-[#1B7AA3]" />
                    {genSubject} · {genCount} cards
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#1B7AA3]">
                    {genCustomizeOpen ? "Hide" : "Customize"}
                    {genCustomizeOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </span>
                </button>

                {genCustomizeOpen && (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Subject</Label>
                      <select
                        value={genSubject}
                        onChange={(e) => setGenSubject(e.target.value)}
                        className="w-full rounded-xl border border-[#1B7AA3] bg-background px-3 py-2 text-sm font-medium outline-none"
                      >
                        {FLASHCARD_SUBJECTS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Card Count</Label>
                      <select
                        value={genCount}
                        onChange={(e) => setGenCount(Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-200 bg-background px-3 py-2 text-sm font-medium outline-none"
                      >
                        {FLASHCARD_COUNTS.map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {genError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {genError}
              </div>
            )}

            <Button
              disabled={!genNotes.trim() || generating}
              onClick={handleGenerate}
              className="w-full h-12 rounded-xl bg-[#1B7AA3] hover:bg-[#14658A] disabled:bg-slate-200 disabled:text-slate-400 font-bold"
            >
              <Layers className="mr-2 h-4 w-4" />
              {generating ? "Generating Flashcards…" : "Generate Flashcards"}
            </Button>
          </div>
        )}

        {screenMode === "deck_study" && activeDeck && (
          <div className="space-y-4">
            {notice && (
              <div className="rounded-xl bg-[#E6F1F6] px-3.5 py-2 text-xs font-medium text-[#1B7AA3]">
                {notice}
              </div>
            )}
            <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
              <span>
                {activeDeckQueue.due.length} due · {activeDeckQueue.fresh.length} new · {activeDeck.cards.length} total
              </span>
              <button
                type="button"
                onClick={() => setShowAddCardModal(true)}
                className="text-[#1B7AA3] font-semibold hover:underline"
              >
                + Add Card
              </button>
            </div>

            {activeDeck.cards.length === 0 ? (
              <Card className="rn-card-elevated">
                <CardContent className="p-8 text-center space-y-3">
                  <p className="font-bold">No cards in this deck yet</p>
                  <Button
                    onClick={() => setShowAddCardModal(true)}
                    className="rounded-xl bg-[#1B7AA3] hover:bg-[#14658A]"
                  >
                    <Plus className="mr-1.5 h-4 w-4" /> Add First Card
                  </Button>
                </CardContent>
              </Card>
            ) : activeDeckCurrent ? (
              <Card className="rn-card-elevated rounded-2xl">
                <CardHeader>
                  <CardDescription className="text-[#1B7AA3] font-semibold">
                    {revealed ? "Answer" : "Question"}
                  </CardDescription>
                  <CardTitle className="text-base whitespace-pre-wrap">{activeDeckCurrent.front}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {revealed ? (
                    <>
                      <div className="rounded-xl bg-[#E6F1F6] p-4 text-sm whitespace-pre-wrap">
                        {activeDeckCurrent.back}
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {GRADES.map((g) => (
                          <button
                            key={g.label}
                            type="button"
                            onClick={() => gradeCard(activeDeckCurrent.id, g.q)}
                            className={`rounded-xl border px-2 py-2 text-xs font-bold transition ${g.cls}`}
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <Button
                      onClick={() => setRevealed(true)}
                      className="w-full rounded-xl bg-[#1B7AA3] hover:bg-[#14658A]"
                    >
                      Show Answer
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="border-emerald-200 bg-emerald-50">
                <CardContent className="p-6 text-center space-y-1">
                  <p className="font-bold text-emerald-800">All caught up!</p>
                  <p className="text-xs text-emerald-700">Come back tomorrow or add more cards to keep practicing.</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {screenMode === "subject_bank" && (
          <div className="space-y-5">
            <p className="text-sm text-muted-foreground">
              Cards come from concept notes and past questions. Review state stays on this device.
            </p>
            <div className="flex items-center gap-2">
              <Label htmlFor="srs-subject">Subject</Label>
              <SubjectSelect
                id="srs-subject"
                value={subjectKey}
                chosen={goals.subjects}
                onChange={(k) => {
                  setPicked(k);
                  setRevealed(false);
                }}
              />
            </div>

            {loading && <p className="text-sm text-muted-foreground">Loading cards…</p>}
            {!loading && (failed || cards.length === 0) && (
              <ComingSoon
                title="Cards for this subject"
                kind="Notes"
                message="No concept notes or past questions are indexed for this subject yet. Cards appear here as the pyq-bank grows."
                backHref="/pyqs"
                backLabel="PYQ bank"
              />
            )}

            {!loading && cards.length > 0 && (
              <Card className="rn-card-elevated rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-base">
                    {current ? (current.kind === "concept" ? "Concept" : current.kind === "pyq" ? "Past question" : "Drill") : "All done"}
                  </CardTitle>
                  <CardDescription>
                    {queue.due.length} due, {queue.fresh.length} new today, {cards.length} cards in deck
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {current ? (
                    <>
                      <p className="whitespace-pre-wrap text-sm font-medium">{current.front}</p>
                      {revealed ? (
                        <>
                          <p className="whitespace-pre-wrap rounded-xl bg-[#E6F1F6] p-3.5 text-sm">{current.back}</p>
                          <div className="flex flex-wrap gap-2">
                            {GRADES.map((g) => (
                              <button
                                key={g.label}
                                type="button"
                                onClick={() => gradeCard(current.id, g.q)}
                                className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${g.cls}`}
                              >
                                {g.label}
                              </button>
                            ))}
                          </div>
                        </>
                      ) : (
                        <Button
                          onClick={() => setRevealed(true)}
                          className="rounded-xl bg-[#1B7AA3] hover:bg-[#14658A]"
                        >
                          Show answer
                        </Button>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">Nothing due. Come back tomorrow.</p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Create Flashcard Deck Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 p-5 space-y-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#E6F1F6] flex items-center justify-center">
                <FolderPlus className="h-5 w-5 text-[#1B7AA3]" />
              </div>
              <h3 className="text-base font-bold flex-1">Create Flashcard Deck</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              type="text"
              value={newDeckTitle}
              onChange={(e) => setNewDeckTitle(e.target.value)}
              placeholder="Deck title"
              className="w-full rounded-xl bg-[#F1F5F9] dark:bg-slate-800 px-3.5 py-3 text-sm outline-none focus:ring-2 focus:ring-[#1B7AA3]"
            />
            <div className="space-y-1">
              <Label className="text-xs font-medium text-[#1B7AA3]">Subject</Label>
              <select
                value={newDeckSubject}
                onChange={(e) => setNewDeckSubject(e.target.value)}
                className="w-full rounded-xl border border-[#1B7AA3] bg-background px-3.5 py-3 text-sm font-medium outline-none"
              >
                {FLASHCARD_SUBJECTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <Button
              disabled={!newDeckTitle.trim()}
              onClick={handleCreateDeck}
              className="w-full h-12 rounded-xl bg-[#1B7AA3] hover:bg-[#14658A] font-bold"
            >
              Create &amp; Add Cards
            </Button>
          </div>
        </div>
      )}

      {/* Add Card Modal */}
      {showAddCardModal && activeDeck && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Add Flashcard</h3>
                <p className="text-xs text-muted-foreground">{activeDeck.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCardModal(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <textarea
              value={cardFront}
              onChange={(e) => setCardFront(e.target.value)}
              placeholder="Front (Question / Term)"
              rows={2}
              className="w-full rounded-xl bg-[#F3F6FA] dark:bg-slate-800 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#1B7AA3]"
            />
            <textarea
              value={cardBack}
              onChange={(e) => setCardBack(e.target.value)}
              placeholder="Back (Answer / Definition)"
              rows={3}
              className="w-full rounded-xl bg-[#F3F6FA] dark:bg-slate-800 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#1B7AA3]"
            />
            <div className="flex gap-2.5">
              <Button variant="outline" onClick={() => setShowAddCardModal(false)} className="flex-1 rounded-xl">
                Done
              </Button>
              <Button
                disabled={!cardFront.trim() || !cardBack.trim()}
                onClick={handleAddCard}
                className="flex-[1.4] rounded-xl bg-[#1B7AA3] hover:bg-[#14658A] font-bold"
              >
                Save &amp; Add Another
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
