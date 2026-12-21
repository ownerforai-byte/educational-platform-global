import type { AIChatMessage } from "./service";

/** Read the tutor's format only from instructions, never a student's quoted question. */
export function studyModeFor(messages: AIChatMessage[]) {
  for (const turn of messages) {
    if (turn.role !== "system" && turn.role !== "developer") continue;
    const match = /STUDY WIDGET MODE:\s*(UNDERSTANDING|THEORY|OBJECTIVE)\b/i.exec(turn.content);
    if (match) return match[1].toLowerCase();
  }
  return null;
}
