import type { PracticeAttempt } from "./history";

/**
 * Mistake bank derivation — flattens every WRONG review item across practice
 * attempts (newest attempt first, one entry per prompt so repeats collapse).
 * Ported identically to Android's `buildMistakeEntries` in MistakeBankScreen.kt.
 */
export interface MistakeEntry {
  prompt: string;
  topic: string;
  chosen: string;
  answer: string;
  explanation: string;
  subjectLabel: string;
  createdAt: string;
}

export function buildMistakeEntries(attempts: PracticeAttempt[]): MistakeEntry[] {
  const seen = new Set<string>();
  const entries: MistakeEntry[] = [];
  for (const attempt of attempts) {
    for (const item of attempt.review) {
      if (item.correct) continue;
      const prompt = item.prompt.trim();
      if (!prompt || seen.has(prompt)) continue;
      seen.add(prompt);
      entries.push({
        prompt,
        topic: item.topic || attempt.topic || "",
        chosen: item.chosen,
        answer: item.answer,
        explanation: item.explanation,
        subjectLabel: attempt.subjectLabel || attempt.subjectSlug,
        createdAt: attempt.createdAt,
      });
    }
  }
  return entries;
}
