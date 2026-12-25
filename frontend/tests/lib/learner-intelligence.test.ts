import { describe, expect, it } from "vitest";
import {
  defaultAiStudyPlans,
  defaultExamCountdowns,
  defaultLearnerProfile,
  defaultLearningEvents,
  normalizeLearnerProfile,
  topicMasteryKey,
  type AiStudyPlansEnvelope,
  type ExamCountdownsEnvelope,
  type LearnerProfileEnvelope,
  type LearningEventsEnvelope,
} from "@/types/learner-intelligence";
import {
  mergeExamCountdowns,
  mergeLearnerProfile,
  mergeLearningEvents,
  mergeStudyPlans,
} from "@/lib/state/user-state";
import {
  applyForgettingCurveDecay,
  buildRecommendations,
  computeExamReadiness,
  computeTopicMastery,
  recalculateLearnerProfile,
  regenerateTodayPlan,
} from "@/lib/learner/mastery-engine";
import { selectAutoSrsCards } from "@/lib/learner/learning-events";

describe("learner-intelligence contracts & mergers", () => {
  it("normalizes empty/corrupt profile safely with defaults", () => {
    const p = normalizeLearnerProfile(null);
    expect(p.schemaVersion).toBe(1);
    expect(p.preferredBoard).toBe("neb-nepal");
    expect(p.errorTaxonomy).toEqual({ conceptual: 0, formula: 0, calculation: 0, time: 0 });
  });

  it("merges exam_countdowns by id with tombstone timestamp protection", () => {
    const local: ExamCountdownsEnvelope = {
      ...defaultExamCountdowns("2026-12-25T10:00:00Z"),
      items: [
        {
          id: "e1",
          title: "NEB Physics",
          examType: "board",
          calendar: "BS",
          examDate: "2084-01-15",
          examDateAD: "2027-04-28",
          timezone: "Asia/Kathmandu",
          isActive: true,
          createdAt: "2026-12-20T00:00:00Z",
          updatedAt: "2026-12-25T10:00:00Z",
          deletedAt: "2026-12-25T10:00:00Z",
        },
        {
          id: "e2",
          title: "Chemistry Mock",
          examType: "internal",
          calendar: "AD",
          examDate: "2027-01-10",
          examDateAD: "2027-01-10",
          timezone: "Asia/Kathmandu",
          isActive: true,
          createdAt: "2026-12-20T00:00:00Z",
          updatedAt: "2026-12-25T08:00:00Z",
        },
      ],
    };
    const remote: ExamCountdownsEnvelope = {
      ...defaultExamCountdowns("2026-12-25T09:00:00Z"),
      items: [
        {
          ...local.items[0],
          updatedAt: "2026-12-25T09:00:00Z",
          deletedAt: null,
        },
        {
          ...local.items[1],
          title: "Chemistry Mock (Updated)",
          updatedAt: "2026-12-25T11:00:00Z",
        },
      ],
    };

    const merged = mergeExamCountdowns(local, remote);
    const e1 = merged.items.find((i) => i.id === "e1");
    const e2 = merged.items.find((i) => i.id === "e2");
    expect(e1?.deletedAt).toBe("2026-12-25T10:00:00Z"); // tombstone wins over older edit
    expect(e2?.title).toBe("Chemistry Mock (Updated)"); // newer edit wins
  });

  it("merges ai_study_plans without regressing completed tasks on tied timestamps", () => {
    const local: AiStudyPlansEnvelope = {
      ...defaultAiStudyPlans("2026-12-25T10:00:00Z"),
      plans: [
        {
          id: "p1",
          title: "Physics Plan",
          targetExam: "NEB",
          createdAt: "2026-12-20T00:00:00Z",
          updatedAt: "2026-12-25T10:00:00Z",
          status: "active",
          tasks: [
            {
              id: "t1",
              subject: "Physics",
              topic: "Kinematics",
              scheduledDate: "2026-12-25",
              durationMinutes: 45,
              status: "completed",
              updatedAt: "2026-12-25T10:00:00Z",
            },
          ],
        },
      ],
    };
    const remote: AiStudyPlansEnvelope = {
      ...local,
      plans: [
        {
          ...local.plans[0],
          tasks: [
            {
              ...local.plans[0].tasks[0],
              status: "pending",
              updatedAt: "2026-12-25T10:00:00Z",
            },
            {
              id: "t2",
              subject: "Physics",
              topic: "Optics",
              scheduledDate: "2026-12-26",
              durationMinutes: 30,
              status: "pending",
              updatedAt: "2026-12-25T10:00:00Z",
            },
          ],
        },
      ],
    };

    const merged = mergeStudyPlans(local, remote);
    expect(merged.plans[0].tasks).toHaveLength(2);
    expect(merged.plans[0].tasks.find((t) => t.id === "t1")?.status).toBe("completed");
  });

  it("merges learner_profile preserving max errorTaxonomy and topic attempts", () => {
    const local: LearnerProfileEnvelope = {
      ...defaultLearnerProfile("2026-12-25T10:00:00Z"),
      errorTaxonomy: { conceptual: 5, formula: 2, calculation: 1, time: 0 },
      masteryByTopic: {
        [topicMasteryKey("Physics", "Kinematics")]: {
          topic: "Kinematics",
          subject: "Physics",
          mastery: 55,
          status: "improving",
          attempts: 10,
          correct: 6,
          repeatedMistakes: 2,
          srsRetention: 0.5,
          revisionCount: 3,
          lastRevisedAt: "2026-12-24T00:00:00Z",
          updatedAt: "2026-12-25T09:00:00Z",
        },
      },
    };
    const remote: LearnerProfileEnvelope = {
      ...defaultLearnerProfile("2026-12-25T11:00:00Z"),
      preferredBoard: "cbse",
      errorTaxonomy: { conceptual: 3, formula: 7, calculation: 1, time: 2 },
      masteryByTopic: {
        [topicMasteryKey("Physics", "Kinematics")]: {
          topic: "Kinematics",
          subject: "Physics",
          mastery: 62,
          status: "improving",
          attempts: 8,
          correct: 5,
          repeatedMistakes: 1,
          srsRetention: 0.7,
          revisionCount: 2,
          lastRevisedAt: "2026-12-25T00:00:00Z",
          updatedAt: "2026-12-25T11:00:00Z",
        },
      },
    };

    const merged = mergeLearnerProfile(local, remote);
    expect(merged.preferredBoard).toBe("cbse");
    expect(merged.errorTaxonomy).toEqual({ conceptual: 5, formula: 7, calculation: 1, time: 2 });
    const kin = merged.masteryByTopic[topicMasteryKey("Physics", "Kinematics")];
    expect(kin.attempts).toBe(10);
    expect(kin.revisionCount).toBe(3);
    expect(kin.mastery).toBe(62);
  });

  it("merges learning_events append-only with dedupe and chronological order", () => {
    const local: LearningEventsEnvelope = {
      ...defaultLearningEvents("2026-12-25T10:00:00Z"),
      events: [
        {
          eventId: "e2",
          eventType: "question_wrong",
          subject: "Physics",
          topic: "Optics",
          source: "mock_exam",
          errorType: "formula",
          timestamp: "2026-12-25T10:00:00Z",
        },
      ],
    };
    const remote: LearningEventsEnvelope = {
      ...defaultLearningEvents("2026-12-25T11:00:00Z"),
      events: [
        local.events[0],
        {
          eventId: "e1",
          eventType: "question_correct",
          subject: "Physics",
          topic: "Kinematics",
          source: "interactive_quiz",
          timestamp: "2026-12-25T09:00:00Z",
        },
      ],
    };
    const merged = mergeLearningEvents(local, remote);
    expect(merged.events.map((e) => e.eventId)).toEqual(["e1", "e2"]);
  });
});

describe("mastery engine, forgetting-curve decay, readiness & Auto-SRS", () => {
  it("applies forgetting-curve decay after 7 grace days, capped at -25, floored at 15", () => {
    const nowMs = Date.parse("2026-12-25T00:00:00Z");
    const fiveDaysAgo = new Date(nowMs - 5 * 86_400_000).toISOString();
    const seventeenDaysAgo = new Date(nowMs - 17 * 86_400_000).toISOString(); // 10 days past grace = -15
    const sixtyDaysAgo = new Date(nowMs - 60 * 86_400_000).toISOString(); // capped at -25

    expect(applyForgettingCurveDecay(80, fiveDaysAgo, nowMs)).toBe(80);
    expect(applyForgettingCurveDecay(80, seventeenDaysAgo, nowMs)).toBe(65);
    expect(applyForgettingCurveDecay(80, sixtyDaysAgo, nowMs)).toBe(55);
    expect(applyForgettingCurveDecay(20, sixtyDaysAgo, nowMs)).toBe(15);
  });

  it("computes exam readiness and ROI-ordered recommendations", () => {
    const nowMs = Date.parse("2026-12-25T00:00:00Z");
    const profile = recalculateLearnerProfile(
      {
        ...defaultLearnerProfile("2026-12-25T00:00:00Z"),
        errorTaxonomy: { conceptual: 2, formula: 6, calculation: 0, time: 0 },
        masteryByTopic: {
          [topicMasteryKey("Physics", "Kinematics")]: computeTopicMastery(
            {
              subject: "Physics",
              topic: "Kinematics",
              attempts: 6,
              correct: 1,
              repeatedMistakes: 3,
              srsRetention: 0.2,
              revisionCount: 1,
              lastRevisedAt: "2026-12-24T00:00:00Z",
            },
            nowMs,
          ),
          [topicMasteryKey("Chemistry", "Electrochemistry")]: computeTopicMastery(
            {
              subject: "Chemistry",
              topic: "Electrochemistry",
              attempts: 10,
              correct: 9,
              repeatedMistakes: 0,
              srsRetention: 0.9,
              revisionCount: 5,
              lastRevisedAt: "2026-12-24T00:00:00Z",
            },
            nowMs,
          ),
        },
      },
      nowMs,
    );
    const countdowns: ExamCountdownsEnvelope = {
      ...defaultExamCountdowns("2026-12-25T00:00:00Z"),
      items: [
        {
          id: "ex1",
          title: "NEB Board",
          examType: "board",
          calendar: "AD",
          examDate: "2027-01-04",
          examDateAD: "2027-01-04",
          timezone: "Asia/Kathmandu",
          isActive: true,
          createdAt: "2026-12-01T00:00:00Z",
          updatedAt: "2026-12-01T00:00:00Z",
        },
      ],
    };

    const readiness = computeExamReadiness(profile, countdowns, nowMs);
    expect(readiness.daysToNearestExam).toBe(10);
    expect(readiness.urgencyLabel).toBe("critical");
    expect(readiness.score).toBeGreaterThan(0);
    expect(readiness.score).toBeLessThanOrEqual(100);

    const recs = buildRecommendations(profile, countdowns, 4, new Set(), nowMs);
    expect(recs.length).toBeGreaterThanOrEqual(3);
    expect(recs[0].priority).toBeGreaterThanOrEqual(recs[1].priority);
    expect(recs.some((r) => r.kind === "formula_revision")).toBe(true);
    expect(recs.some((r) => r.kind === "mock_exam")).toBe(true);

    const plan = regenerateTodayPlan(
      {
        id: "pl1",
        title: "Daily Plan",
        targetExam: "NEB Board",
        createdAt: "2026-12-24T00:00:00Z",
        updatedAt: "2026-12-24T00:00:00Z",
        status: "active",
        tasks: [
          {
            id: "done1",
            subject: "Math",
            topic: "Vectors",
            scheduledDate: "2026-12-25",
            durationMinutes: 30,
            status: "completed",
            updatedAt: "2026-12-25T00:00:00Z",
          },
        ],
      },
      profile,
      countdowns,
      nowMs,
    );
    expect(plan.tasks.some((t) => t.id === "done1" && t.status === "completed")).toBe(true);
    expect(plan.tasks.some((t) => t.status === "pending" && t.topic === "Kinematics")).toBe(true);
  });

  it("deduplicates Auto-SRS by questionId, prioritizes conceptual/formula, and caps at 10", () => {
    const candidates = Array.from({ length: 14 }, (_, i) => ({
      questionId: i === 13 ? "q0" : `q${i}`, // duplicate q0
      subject: "Physics",
      topic: "Kinematics",
      front: `Q${i}`,
      back: `A${i}`,
      errorType: (i % 4 === 0 ? "conceptual" : i % 4 === 1 ? "formula" : "time") as
        | "conceptual"
        | "formula"
        | "time",
    }));

    const selected = selectAutoSrsCards(candidates, new Set(["q1"]), 10);
    expect(selected).toHaveLength(10);
    expect(selected.some((c) => c.questionId === "q1")).toBe(false);
    expect(new Set(selected.map((c) => c.questionId)).size).toBe(10);
    expect(["conceptual", "formula"]).toContain(selected[0].errorType);
  });
});
