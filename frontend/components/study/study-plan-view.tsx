"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Circle,
  Cloud,
  CloudOff,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
} from "lucide-react";
import {
  AI_STUDY_PLANS_NAMESPACE,
  EXAM_COUNTDOWNS_NAMESPACE,
  scheduleNamespacePush,
} from "@/lib/state/user-state";
import {
  readAiStudyPlans,
  readExamCountdowns,
  readLearnerProfile,
  readLearnerSyncStatus,
  recordLearningEvent,
  syncAllLearnerState,
  writeAiStudyPlans,
  writeExamCountdowns,
  type LearnerSyncStatus,
} from "@/lib/learner/learning-events";
import {
  buildRecommendations,
  computeExamReadiness,
  regenerateTodayPlan,
} from "@/lib/learner/mastery-engine";
import {
  LEARNER_SCHEMA_VERSION,
  type AiStudyPlansEnvelope,
  type ExamCountdownRecord,
  type ExamCountdownsEnvelope,
  type LearnerProfileEnvelope,
  type StudyPlanRecord,
} from "@/types/learner-intelligence";

function formatShortTime(iso: string | null): string {
  if (!iso) return "Not synced yet";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recently";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function daysUntil(dateAD: string): number {
  const ts = Date.parse(`${dateAD.slice(0, 10)}T00:00:00Z`);
  if (!Number.isFinite(ts)) return 0;
  return Math.max(0, Math.ceil((ts - Date.now()) / 86_400_000));
}

export function StudyPlanView() {
  const [plansEnv, setPlansEnv] = useState<AiStudyPlansEnvelope>(() => readAiStudyPlans());
  const [countdownsEnv, setCountdownsEnv] = useState<ExamCountdownsEnvelope>(() =>
    readExamCountdowns(),
  );
  const [profile, setProfile] = useState<LearnerProfileEnvelope>(() => readLearnerProfile());
  const [syncMeta, setSyncMeta] = useState<LearnerSyncStatus>(() => readLearnerSyncStatus());
  const [syncing, setSyncing] = useState(false);
  const [syncState, setSyncState] = useState<"idle" | "synced" | "offline" | "guest" | "conflict">(
    "idle",
  );
  const [dismissedRecs, setDismissedRecs] = useState<Set<string>>(() => new Set());
  const [newPlanTitle, setNewPlanTitle] = useState("");
  const [newExamTitle, setNewExamTitle] = useState("");
  const [newExamDate, setNewExamDate] = useState("");

  const refreshLocal = useCallback(() => {
    setPlansEnv(readAiStudyPlans());
    setCountdownsEnv(readExamCountdowns());
    setProfile(readLearnerProfile());
    setSyncMeta(readLearnerSyncStatus());
  }, []);

  const runSync = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await syncAllLearnerState();
      setSyncState(res.status);
      setSyncMeta(res.syncMeta);
      refreshLocal();
    } finally {
      setSyncing(false);
    }
  }, [refreshLocal]);

  useEffect(() => {
    let cancelled = false;
    void syncAllLearnerState()
      .then((res) => {
        if (cancelled) return;
        setSyncState(res.status);
        setSyncMeta(res.syncMeta);
        refreshLocal();
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [refreshLocal]);

  const activePlans = useMemo(
    () => plansEnv.plans.filter((p) => !p.deletedAt && p.status === "active"),
    [plansEnv.plans],
  );
  const otherPlans = useMemo(
    () => plansEnv.plans.filter((p) => !p.deletedAt && p.status !== "active"),
    [plansEnv.plans],
  );
  const activeCountdowns = useMemo(
    () =>
      countdownsEnv.items
        .filter((i) => !i.deletedAt && i.isActive)
        .sort((a, b) => a.examDateAD.localeCompare(b.examDateAD)),
    [countdownsEnv.items],
  );

  const readiness = useMemo(
    () => computeExamReadiness(profile, countdownsEnv),
    [profile, countdownsEnv],
  );
  const recommendations = useMemo(
    () => buildRecommendations(profile, countdownsEnv, 0, dismissedRecs),
    [profile, countdownsEnv, dismissedRecs],
  );

  const persistPlans = useCallback((next: AiStudyPlansEnvelope) => {
    setPlansEnv(next);
    writeAiStudyPlans(next);
    scheduleNamespacePush(AI_STUDY_PLANS_NAMESPACE, next);
  }, []);

  const persistCountdowns = useCallback((next: ExamCountdownsEnvelope) => {
    setCountdownsEnv(next);
    writeExamCountdowns(next);
    scheduleNamespacePush(EXAM_COUNTDOWNS_NAMESPACE, next);
  }, []);

  const handleCreatePlan = () => {
    const title = newPlanTitle.trim() || "Daily Revision Plan";
    const nowIso = new Date().toISOString();
    const basePlan: StudyPlanRecord = {
      id: `plan_${Date.now()}`,
      title,
      targetExam: profile.targetExam || activeCountdowns[0]?.title || "NEB",
      examId: activeCountdowns[0]?.id ?? null,
      createdAt: nowIso,
      updatedAt: nowIso,
      status: "active",
      tasks: [],
    };
    const seeded = regenerateTodayPlan(basePlan, profile, countdownsEnv);
    persistPlans({
      schemaVersion: LEARNER_SCHEMA_VERSION,
      updatedAt: nowIso,
      plans: [seeded, ...plansEnv.plans],
    });
    setNewPlanTitle("");
  };

  const handleToggleTask = (planId: string, taskId: string) => {
    const nowIso = new Date().toISOString();
    const nextPlans = plansEnv.plans.map((p) => {
      if (p.id !== planId) return p;
      const tasks = p.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const done = t.status !== "completed";
        if (done) {
          recordLearningEvent({
            eventId: `evt_task_${planId}_${taskId}_${nowIso.slice(0, 10)}`,
            eventType: "study_plan_completed",
            subject: t.subject,
            topic: t.topic,
            source: "study_plan",
            timestamp: nowIso,
          });
        }
        return {
          ...t,
          status: (done ? "completed" : "pending") as "completed" | "pending",
          completedAt: done ? nowIso : null,
          updatedAt: nowIso,
        };
      });
      const allDone = tasks.length > 0 && tasks.every((t) => t.status === "completed");
      return {
        ...p,
        tasks,
        status: allDone ? ("completed" as const) : p.status,
        updatedAt: nowIso,
      };
    });
    persistPlans({
      schemaVersion: LEARNER_SCHEMA_VERSION,
      updatedAt: nowIso,
      plans: nextPlans,
    });
    setProfile(readLearnerProfile());
  };

  const handleRegenerateToday = (planId: string) => {
    const nowIso = new Date().toISOString();
    const nextPlans = plansEnv.plans.map((p) =>
      p.id === planId ? regenerateTodayPlan(p, profile, countdownsEnv) : p,
    );
    persistPlans({
      schemaVersion: LEARNER_SCHEMA_VERSION,
      updatedAt: nowIso,
      plans: nextPlans,
    });
  };

  const handleSetStatus = (planId: string, status: StudyPlanRecord["status"]) => {
    const nowIso = new Date().toISOString();
    persistPlans({
      schemaVersion: LEARNER_SCHEMA_VERSION,
      updatedAt: nowIso,
      plans: plansEnv.plans.map((p) =>
        p.id === planId ? { ...p, status, updatedAt: nowIso } : p,
      ),
    });
  };

  const handleAddExam = () => {
    const title = newExamTitle.trim();
    const date = newExamDate.trim();
    if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    const nowIso = new Date().toISOString();
    const item: ExamCountdownRecord = {
      id: `exam_${Date.now()}`,
      title,
      subject: "All Subjects",
      examType: "board",
      calendar: "AD",
      examDate: date,
      examDateAD: date,
      timezone: "Asia/Kathmandu",
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
      deletedAt: null,
    };
    persistCountdowns({
      schemaVersion: LEARNER_SCHEMA_VERSION,
      updatedAt: nowIso,
      items: [...countdownsEnv.items, item],
    });
    setNewExamTitle("");
    setNewExamDate("");
  };

  const handleRemoveExam = (id: string) => {
    const nowIso = new Date().toISOString();
    persistCountdowns({
      schemaVersion: LEARNER_SCHEMA_VERSION,
      updatedAt: nowIso,
      items: countdownsEnv.items.map((item) =>
        item.id === id ? { ...item, deletedAt: nowIso, updatedAt: nowIso, isActive: false } : item,
      ),
    });
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#095873]">Study Plan</h1>
          <p className="text-xs text-muted-foreground">
            Adaptive daily tasks, exam countdowns, and unified learner intelligence.
          </p>
        </div>

        {/* Live Sync Status Indicator */}
        <button
          type="button"
          onClick={() => void runSync()}
          disabled={syncing}
          className="inline-flex items-center gap-2 rounded-full border border-[#CDE4F2] bg-white px-3 py-1.5 text-xs font-semibold text-[#095873] shadow-xs transition hover:bg-[#F0F7FC] disabled:opacity-60"
        >
          {syncState === "offline" || syncMeta.pendingSyncCount > 0 ? (
            <CloudOff className="h-3.5 w-3.5 text-amber-600" />
          ) : (
            <Cloud className="h-3.5 w-3.5 text-emerald-600" />
          )}
          <span>
            {syncing
              ? "Syncing…"
              : syncState === "guest"
                ? "Local mode"
                : syncMeta.pendingSyncCount > 0
                  ? `${syncMeta.pendingSyncCount} pending · saved locally`
                  : `Synced · ${formatShortTime(syncMeta.lastSyncedAt)}`}
          </span>
          <RefreshCw className={`h-3 w-3 ${syncing ? "animate-spin" : ""}`} />
        </button>
      </header>

      {/* Exam Readiness & Decay Summary */}
      <section className="rn-card-elevated rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-sm text-foreground">
            <TrendingUp className="h-4 w-4 text-[#095873]" />
            Exam Readiness
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              readiness.urgencyLabel === "critical"
                ? "bg-red-100 text-red-700"
                : readiness.urgencyLabel === "upcoming"
                  ? "bg-amber-100 text-amber-700"
                  : "bg-sky-100 text-[#095873]"
            }`}
          >
            {readiness.nearestExamTitle
              ? `${readiness.daysToNearestExam}d to ${readiness.nearestExamTitle}`
              : "No exam scheduled"}
          </span>
        </div>
        <div className="flex items-end gap-3">
          <span className="text-3xl font-extrabold text-[#095873]">{readiness.score}%</span>
          <span className="text-xs text-muted-foreground pb-1">
            Mastery {readiness.averageMastery}% · SRS Retention {readiness.averageSrsRetention}% ·{" "}
            {readiness.assessedTopics} topic{readiness.assessedTopics === 1 ? "" : "s"} tracked
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#095873] transition-all duration-300"
            style={{ width: `${readiness.score}%` }}
          />
        </div>
      </section>

      {/* ROI-Ranked Recommendations */}
      {recommendations.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
            <Sparkles className="h-4 w-4 text-amber-500" />
            Next Best Actions (ROI-ranked)
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {recommendations.slice(0, 4).map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col justify-between gap-2 rounded-2xl border border-[#CDE4F2] bg-[#F8FBFD] p-3.5"
              >
                <div>
                  <div className="text-xs font-bold text-[#095873]">{rec.title}</div>
                  <p className="mt-0.5 text-[11px] text-slate-600">{rec.reason}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <Link
                    href={rec.href}
                    className="text-[11px] font-bold text-[#095873] hover:underline"
                  >
                    Open →
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      setDismissedRecs((prev) => new Set([...Array.from(prev), rec.id]))
                    }
                    className="text-[11px] text-muted-foreground hover:text-foreground"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Create New Plan */}
      <section className="rn-card-elevated rounded-2xl p-4 flex flex-wrap items-center gap-2.5">
        <input
          value={newPlanTitle}
          onChange={(e) => setNewPlanTitle(e.target.value)}
          placeholder="New study plan title (e.g. Physics Pre-Board Sprint)"
          className="min-w-[200px] flex-1 rounded-xl border border-input bg-background px-3 py-2 text-xs outline-none focus:border-[#095873]"
        />
        <button
          type="button"
          onClick={handleCreatePlan}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#095873] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#07465d]"
        >
          <Plus className="h-3.5 w-3.5" />
          Create Plan
        </button>
      </section>

      {/* Active Study Plans */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
          <Target className="h-4 w-4 text-[#095873]" />
          Active Plans ({activePlans.length})
        </h2>
        {activePlans.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#CDE4F2] p-6 text-center text-xs text-muted-foreground">
            No active study plan yet. Create one above to auto-prioritize your weakest and fading
            topics.
          </div>
        ) : (
          activePlans.map((plan) => {
            const doneCount = plan.tasks.filter((t) => t.status === "completed").length;
            const totalCount = plan.tasks.length;
            const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
            const todayTasks = plan.tasks.filter((t) => t.scheduledDate === todayStr);
            const displayTasks = todayTasks.length > 0 ? todayTasks : plan.tasks;

            return (
              <article key={plan.id} className="rn-card-elevated rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-foreground">{plan.title}</h3>
                    <p className="text-[11px] text-muted-foreground">
                      Target: {plan.targetExam || "General"} · {doneCount}/{totalCount} tasks (
                      {pct}%)
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleRegenerateToday(plan.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#CDE4F2] bg-[#F0F7FC] px-2.5 py-1 text-[11px] font-bold text-[#095873] hover:bg-[#e1f0fa]"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Regenerate Today
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetStatus(plan.id, "paused")}
                      className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] text-muted-foreground hover:bg-muted"
                      title="Pause plan"
                    >
                      <Pause className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <ul className="space-y-1.5">
                  {displayTasks.map((task) => {
                    const done = task.status === "completed";
                    return (
                      <li key={task.id}>
                        <button
                          type="button"
                          onClick={() => handleToggleTask(plan.id, task.id)}
                          className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-left transition hover:bg-slate-50"
                        >
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <Circle className="h-4 w-4 shrink-0 text-slate-400" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div
                              className={`text-xs font-semibold truncate ${
                                done ? "line-through text-muted-foreground" : "text-foreground"
                              }`}
                            >
                              {task.topic || task.subject}
                            </div>
                            <div className="text-[10px] text-muted-foreground">
                              {task.subject} · {task.durationMinutes} min · {task.scheduledDate}
                            </div>
                          </div>
                          {task.priority === "high" && !done && (
                            <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">
                              Priority
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })
        )}
      </section>

      {/* Paused / Completed Plans */}
      {otherPlans.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-foreground">Saved &amp; Completed Plans</h2>
          <div className="space-y-2">
            {otherPlans.map((plan) => (
              <div
                key={plan.id}
                className="flex items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{plan.title}</div>
                  <div className="text-[10px] text-muted-foreground uppercase">{plan.status}</div>
                </div>
                {plan.status === "paused" && (
                  <button
                    type="button"
                    onClick={() => handleSetStatus(plan.id, "active")}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#CDE4F2] px-2.5 py-1 text-[11px] font-bold text-[#095873]"
                  >
                    <Play className="h-3 w-3" />
                    Resume
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Upcoming Exam Countdowns */}
      <section className="rn-card-elevated rounded-2xl p-5 space-y-3">
        <h2 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
          <Calendar className="h-4 w-4 text-[#095873]" />
          Upcoming Exam Countdowns
        </h2>
        <div className="flex flex-wrap gap-2">
          <input
            value={newExamTitle}
            onChange={(e) => setNewExamTitle(e.target.value)}
            placeholder="Exam name"
            className="min-w-[160px] flex-1 rounded-xl border border-input px-3 py-1.5 text-xs"
          />
          <input
            type="date"
            value={newExamDate}
            onChange={(e) => setNewExamDate(e.target.value)}
            className="rounded-xl border border-input px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={handleAddExam}
            className="rounded-xl bg-[#095873] px-3 py-1.5 text-xs font-bold text-white"
          >
            Add
          </button>
        </div>
        {activeCountdowns.length === 0 ? (
          <p className="text-xs text-muted-foreground">No exam countdowns yet.</p>
        ) : (
          <ul className="space-y-1.5">
            {activeCountdowns.map((exam) => (
              <li
                key={exam.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#CDE4F2] bg-[#F8FBFD] px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-foreground truncate">{exam.title}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {exam.calendar === "BS" ? `${exam.examDate} BS · ` : ""}
                    {exam.examDateAD}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#095873]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#095873]">
                    {daysUntil(exam.examDateAD)}d
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveExam(exam.id)}
                    className="text-muted-foreground hover:text-red-600"
                    title="Remove countdown"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
