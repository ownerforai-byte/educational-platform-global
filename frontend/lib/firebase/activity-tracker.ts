"use client";

import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { getClientFirestore } from "./firestore-client";

export interface DailyActivityRecord {
  date: string;
  minutes: number;
  sessions: number;
  quizzes: number;
  quizAccuracySum: number;
  flashcards: number;
  chaptersCompleted: number;
}

export interface ActivityStoreData {
  days: Record<string, DailyActivityRecord>;
  longestSessionMin: number;
}

const LOCAL_KEY = "rn-study-activity:v1";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function readLocalActivity(): ActivityStoreData {
  if (typeof window === "undefined") return { days: {}, longestSessionMin: 0 };
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return { days: {}, longestSessionMin: 0 };
    const parsed = JSON.parse(raw) as Partial<ActivityStoreData>;
    return {
      days: parsed.days && typeof parsed.days === "object" ? parsed.days : {},
      longestSessionMin: typeof parsed.longestSessionMin === "number" ? parsed.longestSessionMin : 0,
    };
  } catch {
    return { days: {}, longestSessionMin: 0 };
  }
}

function writeLocalActivity(data: ActivityStoreData) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues.
  }
}

export function mergeActivityData(a: ActivityStoreData, b: ActivityStoreData): ActivityStoreData {
  const days: Record<string, DailyActivityRecord> = { ...a.days };
  for (const [date, rec] of Object.entries(b.days)) {
    const prev = days[date];
    days[date] = prev
      ? {
          date,
          minutes: Math.max(prev.minutes, rec.minutes),
          sessions: Math.max(prev.sessions, rec.sessions),
          quizzes: Math.max(prev.quizzes, rec.quizzes),
          quizAccuracySum: Math.max(prev.quizAccuracySum, rec.quizAccuracySum),
          flashcards: Math.max(prev.flashcards, rec.flashcards),
          chaptersCompleted: Math.max(prev.chaptersCompleted, rec.chaptersCompleted),
        }
      : rec;
  }
  return { days, longestSessionMin: Math.max(a.longestSessionMin, b.longestSessionMin) };
}

export function subscribeWebActivity(
  uid: string | null | undefined,
  onUpdate: (data: ActivityStoreData) => void,
): () => void {
  const local = readLocalActivity();
  onUpdate(local);
  if (!uid) return () => {};
  const db = getClientFirestore();
  if (!db) return () => {};
  const ref = doc(db, "users", uid, "analytics", "activity");
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const d = snap.data() as Partial<ActivityStoreData>;
      const remote: ActivityStoreData = {
        days: d.days && typeof d.days === "object" ? d.days : {},
        longestSessionMin: typeof d.longestSessionMin === "number" ? d.longestSessionMin : 0,
      };
      const merged = mergeActivityData(readLocalActivity(), remote);
      writeLocalActivity(merged);
      onUpdate(merged);
    },
    () => {},
  );
}

export async function recordWebActivity(
  uid: string | null | undefined,
  delta: {
    minutes?: number;
    sessions?: number;
    quizzes?: number;
    accuracyPct?: number;
    flashcards?: number;
    chaptersCompleted?: number;
  },
) {
  const date = todayIso();
  const data = readLocalActivity();
  const mins = Math.max(1, delta.minutes ?? 1);
  const prev = data.days[date] ?? {
    date,
    minutes: 0,
    sessions: 0,
    quizzes: 0,
    quizAccuracySum: 0,
    flashcards: 0,
    chaptersCompleted: 0,
  };
  const updated: DailyActivityRecord = {
    date,
    minutes: prev.minutes + mins,
    sessions: prev.sessions + (delta.sessions ?? 1),
    quizzes: prev.quizzes + (delta.quizzes ?? 0),
    quizAccuracySum: prev.quizAccuracySum + (delta.accuracyPct ?? 0),
    flashcards: prev.flashcards + (delta.flashcards ?? 0),
    chaptersCompleted: prev.chaptersCompleted + (delta.chaptersCompleted ?? 0),
  };
  const next: ActivityStoreData = {
    days: { ...data.days, [date]: updated },
    longestSessionMin: Math.max(data.longestSessionMin, mins),
  };
  writeLocalActivity(next);

  if (!uid) return;
  const db = getClientFirestore();
  if (!db) return;
  try {
    await setDoc(
      doc(db, "users", uid, "analytics", "activity"),
      {
        longestSessionMin: next.longestSessionMin,
        updatedAt: Date.now(),
        days: { [date]: updated },
      },
      { merge: true },
    );
  } catch {
    // Offline fallback stays persisted locally.
  }
}
