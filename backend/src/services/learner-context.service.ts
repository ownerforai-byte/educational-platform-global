/**
 * Token-budgeted, PII-free Verner AI learner context service.
 *
 * Reads `learner_profile` and `exam_countdowns` from the existing `user_state`
 * store (Supabase with R2 fallback). Never throws, never leaks email/name/id,
 * and caps the injected context block tightly (<= 480 chars / ~120 tokens).
 */
import { supabaseAdmin } from "../db/supabase.js";
import { loadUserStateFromR2 } from "./user-state-r2.js";
import {
  EXAM_COUNTDOWNS_NAMESPACE,
  LEARNER_PROFILE_NAMESPACE,
  type ErrorTaxonomy,
  type ExamCountdownsPayload,
  type LearnerProfilePayload,
} from "../types/learner-intelligence.js";

const MAX_CONTEXT_CHARS = 480;
const READ_TIMEOUT_MS = 1200;

async function readNamespacePayload<T>(userId: string, namespace: string): Promise<T | null> {
  if (!userId) return null;
  const loader = async (): Promise<T | null> => {
    try {
      const { data, error } = await supabaseAdmin
        .from("user_state")
        .select("payload")
        .eq("user_id", userId)
        .eq("namespace", namespace)
        .maybeSingle();
      if (!error && data?.payload && typeof data.payload === "object") {
        return data.payload as T;
      }
    } catch {
      /* fall through to R2 */
    }
    const r2 = await loadUserStateFromR2(userId, namespace).catch(() => null);
    if (r2?.payload && typeof r2.payload === "object") {
      return r2.payload as T;
    }
    return null;
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      loader(),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), READ_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function formatLearnerContextBlock(
  profile: LearnerProfilePayload | null | undefined,
  countdowns: ExamCountdownsPayload | null | undefined,
  nowMs = Date.now(),
): string | null {
  const parts: string[] = [];

  const board = typeof profile?.preferredBoard === "string" && profile.preferredBoard.trim()
    ? profile.preferredBoard.trim().slice(0, 32)
    : "";
  if (board) parts.push(`Board: ${board}`);

  const targetExam = typeof profile?.targetExam === "string" && profile.targetExam.trim()
    ? profile.targetExam.trim().slice(0, 60)
    : "";
  if (targetExam) parts.push(`Target exam: ${targetExam}`);

  const weakTopics = Array.isArray(profile?.weakTopics)
    ? profile.weakTopics
        .filter((t): t is string => typeof t === "string" && t.trim().length > 0)
        .map((t) => t.trim().slice(0, 40))
        .slice(0, 3)
    : [];
  if (weakTopics.length > 0) {
    parts.push(`Top weak topics: ${weakTopics.join(", ")}`);
  }

  const tax: Partial<ErrorTaxonomy> = profile?.errorTaxonomy ?? {};
  const errorEntries = (
    [
      ["conceptual", Number(tax.conceptual ?? 0)],
      ["formula", Number(tax.formula ?? 0)],
      ["calculation", Number(tax.calculation ?? 0)],
      ["time", Number(tax.time ?? 0)],
    ] as Array<[string, number]>
  )
    .filter(([, count]) => Number.isFinite(count) && count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2);
  if (errorEntries.length > 0) {
    parts.push(`Frequent errors: ${errorEntries.map(([k, v]) => `${k}(${v})`).join(", ")}`);
  }

  const upcoming = Array.isArray(countdowns?.items)
    ? countdowns.items
        .filter(
          (item): item is typeof item & { examDateAD: string } =>
            Boolean(item && !item.deletedAt && item.isActive !== false && typeof item.examDateAD === "string"),
        )
        .map((item) => {
          const date = item.examDateAD.slice(0, 10);
          const ts = Date.parse(`${date}T00:00:00Z`);
          return { title: String(item.title ?? "Exam").slice(0, 40), date, ts };
        })
        .filter((item) => Number.isFinite(item.ts) && item.ts >= nowMs - 86_400_000)
        .sort((a, b) => a.ts - b.ts)[0]
    : undefined;
  if (upcoming) {
    const daysLeft = Math.max(0, Math.ceil((upcoming.ts - nowMs) / 86_400_000));
    parts.push(`Nearest exam: ${upcoming.title} on ${upcoming.date} (${daysLeft}d left)`);
  }

  if (parts.length === 0) return null;
  const header = "[LEARNER CONTEXT — personalize gently, never cite raw counts unless asked]";
  return `${header}\n${parts.join(" | ")}`.slice(0, MAX_CONTEXT_CHARS);
}

export async function buildLearnerContextPrompt(userId: string): Promise<string | null> {
  try {
    if (!userId) return null;
    const [profile, countdowns] = await Promise.all([
      readNamespacePayload<LearnerProfilePayload>(userId, LEARNER_PROFILE_NAMESPACE),
      readNamespacePayload<ExamCountdownsPayload>(userId, EXAM_COUNTDOWNS_NAMESPACE),
    ]);
    return formatLearnerContextBlock(profile, countdowns);
  } catch {
    return null;
  }
}
