import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  type Firestore,
} from "firebase/firestore";

const WORKER_SCHEME = "https://";
const WORKER_HOST = "edu-qa-worker.ownerforai.workers.dev";
const WORKER_PATH = "/ask";

function workerAskUrl(): string {
  return WORKER_SCHEME + WORKER_HOST + WORKER_PATH;
}

/** Exact slug logic from edu-qa-worker/src/index.ts. */
function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[\s\p{P}\p{S}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

export interface AskEduQuestionInput {
  classId: string;
  subject: string;
  question: string;
}

export interface AskEduQuestionResult {
  cacheKey: string;
  adapter: string;
  answer: string;
  source: "cache" | "ai";
}

export async function askEduQuestion(
  db: Firestore,
  { classId, subject, question }: AskEduQuestionInput,
): Promise<AskEduQuestionResult> {
  const classSlug = slugify(classId);
  const subjectSlug = slugify(subject);
  const questionSlug = slugify(question);
  const cacheKey = `${classSlug}__${subjectSlug}__${questionSlug}`;

  const ref = doc(db, "qa_cache", cacheKey);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const data = snap.data();
    return {
      cacheKey,
      adapter: typeof data.adapter === "string" ? data.adapter : "",
      answer: typeof data.answer === "string" ? data.answer : "",
      source: "cache",
    };
  }

  const res = await fetch(workerAskUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ classId, subject, question }),
  });

  const payload = (await res.json()) as {
    cacheKey?: string;
    adapter?: string;
    answer?: string;
    error?: string;
  };
  if (!res.ok || typeof payload.answer !== "string" || !payload.answer.trim()) {
    throw new Error(payload.error || `Worker request failed (${res.status})`);
  }

  const adapter = typeof payload.adapter === "string" ? payload.adapter : "";
  const answer = payload.answer;

  await setDoc(ref, {
    answer,
    classId,
    subject,
    adapter,
    createdAt: serverTimestamp(),
  });

  return {
    cacheKey: payload.cacheKey || cacheKey,
    adapter,
    answer,
    source: "ai",
  };
}
