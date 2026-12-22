"use client";

import { useRef, useState } from "react";
import { ArrowLeft, RotateCcw, Share2 } from "lucide-react";
import { isoDay, sm2, type SrsCard, type SrsQuality, type SrsStore } from "./index";

export interface ReviewPlan {
  title: string;
  cards: SrsCard[];
  scheduled: boolean;
}

export function memoryPercent(cards: SrsCard[], store: SrsStore) {
  const total = cards.reduce((sum, card) => {
    const state = store[card.id];
    if (!state) return sum;
    return sum + (state.reps === 0 ? 15 : Math.max(15, Math.min(100,
      50 + 12 * state.reps - 8 * state.lapses + 10 * (state.ease - 2.5))));
  }, 0);
  return cards.length ? Math.round(total / cards.length) : 0;
}

const ratings = [
  [1, "Again", "bg-red-600"],
  [3, "Hard", "bg-amber-500 text-slate-950"],
  [4, "Good", "bg-sky-700"],
  [5, "Easy", "bg-emerald-700"],
] as const;

export function ReviewSession({ plan, store, onGrade, onDone }: {
  plan: ReviewPlan;
  store: SrsStore;
  onGrade: (id: string, grade: SrsQuality) => void;
  onDone: () => void;
}) {
  const [queue, setQueue] = useState(plan.cards);
  const [position, setPosition] = useState(0);
  const [scheduled, setScheduled] = useState(plan.scheduled);
  const [answer, setAnswer] = useState(false);
  const [message, setMessage] = useState("");
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const card = queue[position];
  const retry = position >= plan.cards.length;
  const remaining = queue.length - position;
  const misses = queue.length - plan.cards.length;
  const mode = scheduled ? "Scheduled review" : "Free practice";
  const summary = `You practiced ${plan.cards.length} ${plan.cards.length === 1 ? "card" : "cards"} in "${plan.title}".`;
  function rate(grade: SrsQuality) {
    if (!answer || !card) return;
    if (scheduled && !retry) onGrade(card.id, grade);
    if (grade === 1) setQueue([...queue, card]);
    setAnswer(false);
    setPosition(position + 1);
  }

  async function share() {
    const text = summary + (misses ? ` ${misses} missed and re-queued.` : "");
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setMessage("Summary copied");
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) setMessage("Sharing unavailable. Select the summary to copy it.");
    }
  }

  const banner = !scheduled && (
    <p className="rounded-xl border border-sky-700/20 bg-sky-500/10 p-2 text-center text-xs font-semibold text-sky-700 dark:text-sky-300">
      Free Practice &middot; SM-2 schedule unchanged
    </p>
  );
  return (
    <section className="flex min-h-[calc(100dvh-9rem)] flex-col bg-slate-50 dark:bg-background">
      <header className="grid grid-cols-[44px_minmax(0,1fr)_44px] items-center bg-[#207fa8] px-3 py-2 text-center text-white">
        <button aria-label="Back to decks" onClick={onDone} className="grid size-11 place-items-center rounded-full hover:bg-white/15"><ArrowLeft size={20}/></button>
        <div>
          <h1 className="truncate font-bold">{plan.title}</h1>
          {card && <p className="text-xs">{mode} &middot; {remaining} remaining</p>}
        </div>
      </header>
      {card ? (
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-3 p-4">
          {banner}
          <div aria-live="polite" className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {remaining} {remaining === 1 ? "card" : "cards"} remaining
            {retry && <span className="rounded-full bg-red-100 px-2 py-1 text-red-700">Reviewing again</span>}
            <span className="ml-auto text-sky-700 dark:text-sky-300">{position + 1} of {queue.length}</span>
          </div>
          <progress aria-label="Cards reviewed" className="h-1.5 w-full overflow-hidden rounded-full accent-sky-700" value={position + 1} max={queue.length} />
          <div className="flex flex-1 items-center py-4">
            <button key={position} type="button"
              onPointerDown={e => { swiped.current = false; start.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture?.(e.pointerId); }}
              onPointerCancel={() => { start.current = null; }}
              onPointerUp={e => {
                if (!start.current || !answer) return;
                const dx = e.clientX - start.current.x;
                if (Math.abs(dx) > Math.max(55, Math.abs(e.clientY - start.current.y) * 1.4)) {
                  swiped.current = true;
                  rate(dx > 0 ? 4 : 1);
                }
                start.current = null;
              }}
              onClick={e => { if (!e.detail || !swiped.current) setAnswer(!answer); swiped.current = false; }}
              className={`w-full touch-pan-y rounded-2xl border border-sky-700/20 px-5 py-10 shadow-md transition-colors motion-reduce:transition-none ${answer ? "bg-[#207fa8] text-white" : "bg-card text-card-foreground"}`}>
              <span className="block text-xs font-bold uppercase tracking-widest">{answer ? "Answer" : "Question"}</span>
              <span className="my-5 block max-h-[42dvh] overflow-auto whitespace-pre-wrap text-lg font-semibold [overflow-wrap:anywhere]">{answer ? card.back : card.front}</span>
              <span className="text-xs opacity-80">Tap to flip</span>
            </button>
          </div>
          <p className="text-center text-xs text-muted-foreground">{answer ? "Swipe right for Good or left for Again" : "Tap the card to reveal the answer"}</p>
          <div className="grid grid-cols-4 gap-1.5">
            {ratings.map(([grade, label, color]) => (
              <button key={grade} disabled={!answer} onClick={() => rate(grade)}
                className={`rounded-xl py-3 text-xs font-bold shadow-sm transition enabled:hover:brightness-110 disabled:opacity-40 ${color} ${grade === 3 ? "" : "text-white"}`}>
                {label}
                <span className="mt-1 block font-normal">{grade === 1 ? "Retry" : scheduled && !retry ? sm2(store[card.id], grade, isoDay(new Date())).interval + "d" : "Done"}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mx-auto flex flex-1 flex-col items-center justify-center gap-4 p-4 text-center">
          <RotateCcw className="size-20 rounded-full bg-sky-500/10 p-5 text-sky-600"/>
          <h2 className="text-xl font-bold">{scheduled ? "Review complete!" : "Practice complete!"}</h2>
          {banner}
          <p className="text-sm">{summary}</p>
          <p className="text-xs text-muted-foreground">{misses ? `${misses} missed and re-queued during session` : "No cards missed"}</p>
          <div className="flex gap-2 text-sm font-semibold text-sky-700 dark:text-sky-300">
            <button className="flex items-center gap-2 rounded-xl border border-current px-3 py-3" onClick={() => {
              setQueue(plan.cards); setPosition(0); setScheduled(false); setMessage("");
            }}><RotateCcw size={16}/> Practice Again</button>
            <button className="flex items-center gap-2 rounded-xl border border-current px-3 py-3" onClick={share}><Share2 size={16}/> Share</button>
          </div>
          {message && <p role="status">{message}</p>}
          <button className="rounded-xl bg-sky-700 px-6 py-3 font-bold text-white" onClick={onDone}>Done</button>
        </div>
      )}
    </section>
  );
}
