"use client";

import { Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function useQuestionProgress() {
  const request = useRef<AbortController | null>(null);
  const [progress, setProgress] = useState({ title: "", total: 0, ready: 0 });

  useEffect(() => () => request.current?.abort(), []);

  function begin(title: string, total: number) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setProgress({ title, total, ready: 0 });
    return {
      signal: controller.signal,
      onReady(ready: number) {
        if (!controller.signal.aborted) setProgress({ title, total, ready });
      },
    };
  }

  return { progress, begin, cancel: () => request.current?.abort() };
}

export function QuizGenerating({ title, total, ready, onCancel, flashcards = false }: {
  title: string;
  total: number;
  ready: number;
  onCancel: () => void;
  flashcards?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    if (node.showModal) node.showModal();
    else node.setAttribute("open", "");
    return () => node.close?.();
  }, []);
  return (
    <dialog ref={dialog} onCancel={onCancel} aria-label="Generating study questions"
      className="m-auto h-dvh max-h-dvh w-full max-w-2xl overflow-y-auto bg-background p-0 text-foreground backdrop:bg-slate-950/60 sm:h-[90dvh] sm:rounded-3xl">
      <header className="flex items-center bg-[#0b7095] p-2 text-white">
        <button type="button" onClick={onCancel} aria-label="Cancel generation" className="grid size-11 place-items-center rounded-full hover:bg-white/15"><X size={20}/></button>
        <h2 className="flex-1 truncate pr-11 text-center font-bold capitalize">{title} {flashcards ? "Flashcards" : "Quiz"}</h2>
      </header>
      <div className="space-y-3 p-4 text-center">
        <Sparkles className="mx-auto my-3 size-16 rounded-2xl bg-[#0b7095] p-4 text-white"/>
        <p className="font-bold">{flashcards ? "Generating your flashcards…" : "Generating your quiz…"}</p>
        <p className="text-sm text-muted-foreground">Preparing questions and answers with AI</p>
        <p role="status" className="text-sm font-semibold text-sky-700 dark:text-sky-300">
          {ready >= total ? "Checking answers…" : `Generating ${flashcards ? "card" : "question"} ${ready + 1} of ${total}…`}
        </p>
        {Array.from({ length: Math.min(3, total) }, (_, i) => (
          <div key={i} aria-hidden="true" className="space-y-2.5 rounded-2xl border border-sky-700/20 bg-card p-4">
            <div className="mb-4 flex items-center gap-2">
              <div className="size-4 rounded bg-sky-700/15"/><div className="h-3 w-28 rounded-full bg-sky-700/15"/>
            </div>
            {[100, 93, 100, 86, 72, 96, 55].map((width, j) =>
              <div key={j} style={{ width: width + "%", animationDelay: (i + j) * 80 + "ms" }} className="h-2.5 rounded-full bg-sky-700/15 motion-safe:animate-pulse"/>)}
          </div>
        ))}
      </div>
    </dialog>
  );
}
