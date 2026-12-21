"use client";

import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { getClientFirestore } from "./firestore-client";

export interface WebMistakeItem {
  id: string;
  prompt: string;
  options?: string[];
  chosen: string;
  correctAnswer: string;
  explanation: string;
  subject: string;
  source: string;
  topic?: string;
  streak: number;
  createdAt: string;
  updatedAt: string;
}

export const ALL_MISTAKE_SUBJECTS = [
  "Physics",
  "Chemistry",
  "Biology",
  "Mathematics",
  "English",
  "Nepali",
  "Computer Science",
  "Physics Practical",
  "Chemistry Practical",
  "Biology Practical",
] as const;

const LOCAL_KEY = "rn-mistake-bank:v2";

function hashId(prompt: string): string {
  let h = 0;
  const s = prompt.trim().toLowerCase();
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return `mk-${(h >>> 0).toString(16)}`;
}

export function readWebMistakes(): WebMistakeItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeWebMistakes(items: WebMistakeItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues.
  }
}

async function syncMistakesToFirestore(uid: string | null | undefined, items: WebMistakeItem[]) {
  if (!uid) return;
  const db = getClientFirestore();
  if (!db) return;
  try {
    await setDoc(
      doc(db, "users", uid, "analytics", "mistakes"),
      { items: items.slice(0, 250), updatedAt: Date.now() },
      { merge: true },
    );
  } catch {
    // Offline fallback stays persisted locally.
  }
}

export function subscribeWebMistakes(
  uid: string | null | undefined,
  onUpdate: (items: WebMistakeItem[]) => void,
): () => void {
  const local = readWebMistakes();
  onUpdate(local);
  if (!uid) return () => {};
  const db = getClientFirestore();
  if (!db) return () => {};
  return onSnapshot(
    doc(db, "users", uid, "analytics", "mistakes"),
    (snap) => {
      if (!snap.exists()) return;
      const remote = (snap.data()?.items ?? []) as WebMistakeItem[];
      const map = new Map<string, WebMistakeItem>();
      for (const item of readWebMistakes()) map.set(item.id, item);
      for (const item of remote) {
        const prev = map.get(item.id);
        if (!prev || item.updatedAt >= prev.updatedAt) map.set(item.id, item);
      }
      const merged = Array.from(map.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      writeWebMistakes(merged);
      onUpdate(merged);
    },
    () => {},
  );
}

export function recordWebMistakes(
  uid: string | null | undefined,
  newItems: Array<Omit<WebMistakeItem, "id" | "streak" | "createdAt" | "updatedAt">>,
) {
  if (newItems.length === 0) return;
  const now = new Date().toISOString();
  const map = new Map<string, WebMistakeItem>();
  for (const existing of readWebMistakes()) map.set(existing.id, existing);
  for (const raw of newItems) {
    const prompt = raw.prompt.trim();
    if (!prompt) continue;
    const id = hashId(prompt);
    const prev = map.get(id);
    map.set(id, {
      ...raw,
      id,
      prompt,
      streak: 0,
      subject: raw.subject || "General",
      source: raw.source || "Quiz",
      createdAt: prev?.createdAt || now,
      updatedAt: now,
    });
  }
  const next = Array.from(map.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  writeWebMistakes(next);
  void syncMistakesToFirestore(uid, next);
}

export function markWebMistakeResult(uid: string | null | undefined, id: string, correct: boolean): WebMistakeItem[] {
  const now = new Date().toISOString();
  const next = readWebMistakes().map((item) =>
    item.id === id
      ? { ...item, streak: correct ? Math.min(2, item.streak + 1) : 0, updatedAt: now }
      : item,
  );
  writeWebMistakes(next);
  void syncMistakesToFirestore(uid, next);
  return next;
}

export function deleteWebMistake(uid: string | null | undefined, id: string): WebMistakeItem[] {
  const next = readWebMistakes().filter((item) => item.id !== id);
  writeWebMistakes(next);
  void syncMistakesToFirestore(uid, next);
  return next;
}
