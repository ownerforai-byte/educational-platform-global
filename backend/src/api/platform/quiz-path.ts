import { Router } from "express";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "../../middleware/auth.js";
import { getFirestore } from "../../storage/firebase-admin.js";
import { configuredFreeLlmProviders, chatCompletionsUrl } from "../../ai/providers/free-llm-pool.js";
import { advance, levels, parseQuiz, quizPrompt, selection } from "../../services/quiz-path.js";
import { OWNER_INBOX, escapeHtml } from "../../services/support-mail.js";
import { sendMail } from "../../utils/mailer.js";
import { captureEvent } from "../../lib/posthog.js";
import { flushAiEvents, llmFetch } from "../../lib/ai-observability.js";

type Profile = { progress?: Record<string, number>, lastRequest?: number };
type Session = { questions: ReturnType<typeof parseQuiz>, input: z.infer<typeof selection>,
  stages: number[], paths: string[], owner: string, result?: { score: number, rows: string[] } };
const router = Router();
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const submission = z.object({
  id: z.string().regex(/^[A-Za-z0-9]{20}$/),
  answers: z.array(z.number().int().min(-1).max(3)).min(5).max(20),
});

router.post("/generate", requireAuth, async (req, res) => {
  const parsed = selection.safeParse(req.body);
  if (!parsed.success || parsed.data.chapters.length > parsed.data.count) return res.sendStatus(400);
  const input = parsed.data;
  const db = getFirestore();
  const nim = configuredFreeLlmProviders().find(p => p.spec.name === "nvidia");
  if (!db || !nim) return res.sendStatus(503);
  const user = (req as AuthedRequest).user;
  const owner = digest(user.id);
  const profile = db.collection("quiz_profiles").doc(owner);
  const paths = input.chapters.map(c => digest(JSON.stringify([input.grade, input.subject, c])));
  if (new Set(paths).size !== paths.length) return res.sendStatus(400);
  try {
    const stages = await db.runTransaction(async tx => {
      const data = (await tx.get(profile)).data() as Profile | undefined;
      const now = Date.now();
      if (now - (data?.lastRequest ?? 0) < 8000) return null;
      tx.set(profile, { lastRequest: now }, { merge: true });
      return paths.map(path => Number(data?.progress?.[path] ?? 0));
    });
    if (!stages) return res.sendStatus(429);
    const models = new Set([
      process.env.NVIDIA_QUIZ_MODEL?.trim() || "nvidia/nemotron-3.5-lightning-30b-a3b",
      process.env.NVIDIA_MODEL?.trim() || nim.spec.defaultModel,
    ]);
    let questions: ReturnType<typeof parseQuiz> | undefined;
    for (const model of models) {
      try {
        const response = await llmFetch("nvidia", chatCompletionsUrl(nim.spec), {
          method: "POST", signal: AbortSignal.timeout(35000),
          headers: { Authorization: "Bearer " + nim.apiKey, "Content-Type": "application/json" },
          body: JSON.stringify({
            model, messages: [{ role: "user", content: quizPrompt(input, stages) }],
            temperature: 0.35, max_tokens: 400 * input.count + 500,
            ...(/nemotron|qwen/i.test(model) ? { chat_template_kwargs: { enable_thinking: false } } : {}),
            response_format: { type: "json_object" },
          }),
        });
        if (!response.ok) continue;
        const payload = await response.json() as { choices: {message: {content: string}}[] };
        questions = parseQuiz(payload.choices[0].message.content, input.count, paths.length);
        break;
      } catch { /* Try the next NIM model for network failures or malformed output. */ }
    }
    await flushAiEvents();
    if (!questions) return res.sendStatus(502);
    const id = randomBytes(10).toString("hex");
    const ref = db.collection("quiz_sessions").doc(id);
    await ref.set({ input, owner, paths, stages, questions, created: Date.now() });
    return res.json({ id, questions, stages: stages.map(i => levels[i]) });
  } catch { return res.sendStatus(502); }
});

router.post("/finish", requireAuth, async (req, res) => {
  const parsed = submission.safeParse(req.body);
  if (!parsed.success) return res.sendStatus(400);
  const db = getFirestore();
  if (!db) return res.sendStatus(503);
  const { id, answers } = parsed.data;
  const user = (req as AuthedRequest).user;
  const owner = digest(user.id);
  const profile = db.collection("quiz_profiles").doc(owner);
  const ref = db.collection("quiz_sessions").doc(id);
  const counter = db.collection("feedback_queue_counters").doc("quiz");
  try {
    // Set only when this call scores the quiz, so repeat submits are not counted.
    let completed: Record<string, string | number> | null = null;
    const result = await db.runTransaction(async tx => {
      completed = null;
      const session = (await tx.get(ref)).data() as Session | undefined;
      if (!session || session.owner !== owner || session.questions.length !== answers.length) return null;
      if (session.result) return session.result;
      const questions: ReturnType<typeof parseQuiz> = session.questions;
      const current = ((await tx.get(profile)).data() as Profile | undefined)?.progress ?? {};
      const number = Number((await tx.get(counter)).data()?.last ?? 0) + 1;
      const progress: Record<string, number> = {};
      const rows = (session.paths as string[]).map((path, chapter) => {
        const items = questions.map((q, i) => ({ ...q, answer: answers[i] })).filter(q => q.chapter === chapter);
        const right = items.filter(q => q.answer === q.correct).length;
        const from = session.stages[chapter];
        const next = Math.max(current[path] ?? 0, advance(from, right, items.length));
        progress[path] = next;
        return session.input.chapters[chapter] + " · " + right + "/" + items.length + " · " + levels[from] + " → " + levels[next];
      });
      const score = questions.filter((q, i) => answers[i] === q.correct).length;
      const result = { score, rows };
      tx.set(counter, { last: number });
      tx.set(profile, { progress }, { merge: true });
      tx.set(ref, { answers, result, finished: Date.now() }, { merge: true });
      tx.set(db.collection("quiz_reports").doc(id), {
        number, account: user.id, email: user.email ?? "", category: session.input.subject,
        grade: session.input.grade, score, total: answers.length, rows, status: "queued",
      });
      completed = { subject: session.input.subject, grade: session.input.grade, score, question_count: answers.length };
      return result;
    });
    if (completed) await captureEvent({ event: "quiz_path_completed", properties: completed });
    return result ? res.json(result) : res.sendStatus(404);
  } catch { return res.sendStatus(503); }
});

router.post("/report", async (req, res) => {
  const key = process.env.COMMUNITY_BOT_CRON_KEY?.trim();
  if (!key || req.get("x-community-bot-cron-key") !== key) return res.sendStatus(401);
  const id = req.body?.id;
  if (typeof id !== "string" || !/^[A-Za-z0-9]{20}$/.test(id)) return res.sendStatus(400);
  const db = getFirestore();
  if (!db) return res.sendStatus(503);
  const ref = db.collection("quiz_reports").doc(id);
  try {
    const report = await db.runTransaction(async tx => {
      const data = (await tx.get(ref)).data();
      if (!data || data.status === "sent") return null;
      if (Number(data.lease) > Date.now()) throw Error("Sending");
      tx.set(ref, { lease: Date.now() + 120000 }, { merge: true });
      return data;
    });
    if (!report) return res.sendStatus(204);
    const text = ["Type: quiz", "Queue number: " + report.number, "Category: " + report.category,
      "Score: " + report.score + "/" + report.total, "Account: " + report.account,
      "Email: " + report.email, "", "Class " + report.grade, ...(report.rows as string[])].join("\n");
    const sent = await sendMail({ to: OWNER_INBOX, subject: "Quiz #" + report.number + ": " + report.category,
      text, html: "<pre>" + escapeHtml(text) + "</pre>" });
    if (!sent.sent) return res.sendStatus(503);
    await ref.set({ status: "sent", sentAt: Date.now() }, { merge: true });
    return res.sendStatus(204);
  } catch { return res.sendStatus(503); }
});

export default router;
