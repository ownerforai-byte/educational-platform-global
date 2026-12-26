import type {
  NotificationKind,
  NotificationRule,
  UserNotificationContext,
} from "./notification.types.js";

/**
 * Standard notification rules with condition logic, cooldown thresholds,
 * and templated copy.
 */
export const NOTIFICATION_RULES: Record<NotificationKind, NotificationRule> = {
  account_approved: {
    kind: "account_approved",
    category: "account",
    condition: (ctx) => ctx.accessStatus === "ACTIVE",
    buildPayload: () => ({
      title: "Your account is approved 🎉",
      body: "Sign in to start learning on Ravikisan's Platform.",
      deepLink: "/welcome/approved",
      actionLabel: "Sign In",
    }),
  },

  welcome: {
    kind: "welcome",
    category: "account",
    condition: (ctx) => ctx.accessStatus === "ACTIVE",
    buildPayload: () => ({
      title: "Welcome to Ravikisan's Platform!",
      body: "Your account is ready. Explore NEB notes, PYQs, labs, and Verner AI.",
      deepLink: "/home",
      actionLabel: "Start Learning",
    }),
  },

  login_success: {
    kind: "login_success",
    category: "account",
    cooldownMs: 5 * 60 * 1000,
    condition: () => true,
    // One brand mention only: the title names Verner once, and the body opens
    // with the welcome instead of repeating "Signed in".
    buildPayload: () => ({
      title: "Verner",
      body: "Welcome to Verner. Your study space is ready - notes, PYQs, labs and Verner AI are one tap away.",
      deepLink: "/home",
      actionLabel: "Open Home",
    }),
  },

  account_created: {
    kind: "account_created",
    category: "account",
    condition: (ctx) => ctx.accessStatus === "PENDING",
    buildPayload: () => ({
      title: "Account Registered Successfully",
      body: "Your registration is received and being verified.",
      deepLink: "/welcome/pending",
      actionLabel: "Check Status",
    }),
  },

  account_rejected: {
    kind: "account_rejected",
    category: "account",
    condition: (ctx) => ctx.accessStatus === "REJECTED",
    buildPayload: () => ({
      title: "Access Request Update",
      body: "Your access request could not be approved at this time.",
      deepLink: "/welcome/pending",
      actionLabel: "View Details",
    }),
  },

  account_suspended: {
    kind: "account_suspended",
    category: "account",
    condition: () => true,
    buildPayload: () => ({
      title: "Access update",
      body: "Your account access was changed by the operator. Open the app to see your current status.",
      deepLink: "/welcome/pending",
      actionLabel: "Check Status",
    }),
  },

  tier_changed: {
    kind: "tier_changed",
    category: "account",
    condition: () => true,
    buildPayload: (ctx) => {
      const tier = typeof ctx.metadata?.tier === "string" ? ctx.metadata.tier : "member";
      const label = tier.charAt(0).toUpperCase() + tier.slice(1);
      return {
        title: `Your plan is now ${label}`,
        body: `Your access was updated to ${label}. Your new sections are open in the app.`,
        deepLink: "/billing",
        actionLabel: "View Plan",
      };
    },
  },

  sparks_granted: {
    kind: "sparks_granted",
    category: "account",
    condition: () => true,
    buildPayload: (ctx) => {
      const amount = typeof ctx.metadata?.amount === "number" ? ctx.metadata.amount : 0;
      return {
        title: amount >= 0 ? "Sparks added" : "Sparks adjusted",
        body: amount >= 0
          ? `${amount} sparks were added to your balance by the operator.`
          : `${Math.abs(amount)} sparks were deducted from your balance by the operator.`,
        deepLink: "/credits",
        actionLabel: "Open Wallet",
      };
    },
  },

  sparks_low: {
    kind: "sparks_low",
    category: "account",
    cooldownMs: 12 * 60 * 60 * 1000, // 12 hours
    condition: (ctx) => typeof ctx.credits === "number" && ctx.credits <= 3,
    buildPayload: (ctx) => ({
      title: "⚡ Spark Balance Running Low",
      body: `You have ${ctx.credits ?? 0} spark${(ctx.credits ?? 0) === 1 ? "" : "s"} remaining for Verner AI questions.`,
      deepLink: "/settings",
      actionLabel: "View Balance",
    }),
  },

  sparks_refilled: {
    kind: "sparks_refilled",
    category: "account",
    cooldownMs: 20 * 60 * 60 * 1000, // 20 hours
    condition: (ctx) => typeof ctx.credits === "number" && ctx.credits >= 20,
    buildPayload: (ctx) => ({
      title: "✨ Sparks Refilled",
      body: `Your daily spark pool has refreshed to ${ctx.credits ?? 20} sparks. Ready to solve concepts!`,
      deepLink: "/home",
      actionLabel: "Start Learning",
    }),
  },

  device_limit_warning: {
    kind: "device_limit_warning",
    category: "account",
    cooldownMs: 60 * 60 * 1000, // 1 hour
    condition: (ctx) => Boolean(ctx.metadata?.newDeviceDetected),
    buildPayload: () => ({
      title: "New Device Registered",
      body: "A new device was linked to your learning account.",
      deepLink: "/settings",
      actionLabel: "Review Devices",
    }),
  },

  new_device_login: {
    kind: "new_device_login",
    category: "account",
    cooldownMs: 60 * 60 * 1000, // 1 hour
    condition: (ctx) => Boolean(ctx.metadata?.loginIp),
    buildPayload: (ctx) => ({
      title: "New Login Detected",
      body: `Sign in confirmed${ctx.metadata?.loginIp ? ` from ${ctx.metadata.loginIp}` : ""}.`,
      deepLink: "/settings",
      actionLabel: "Security Settings",
    }),
  },

  /**
   * Exam-date countdown (owner 2026-12-08): fires at 7 / 3 / 1 / 0 days
   * before the exam date the student set in their study goals. The reminders
   * cron computes examInDays from the study-goals user_state payload and
   * passes it through context.metadata.
   */
  exam_countdown: {
    kind: "exam_countdown",
    category: "curriculum",
    cooldownMs: 24 * 60 * 60 * 1000, // one push per day at most
    condition: (ctx) =>
      [7, 3, 1, 0].includes(Number(ctx.metadata?.examInDays)),
    buildPayload: (ctx) => {
      const days = Number(ctx.metadata?.examInDays);
      const title =
        days === 0 ? "🎯 Your exam is TODAY" : `🎯 ${days} day${days === 1 ? "" : "s"} to your exam`;
      const body =
        days === 0
          ? "Stay calm, eat well, and revise only your short notes today. You prepared for this."
          : `Your exam is in ${days} day${days === 1 ? "" : "s"}. Revise your short notes and past questions — you have prepared for this.`;
      return { title, body, deepLink: "/settings", actionLabel: "Open exam date" };
    },
  },

  streak_milestone: {
    kind: "streak_milestone",
    category: "curriculum",
    cooldownMs: 24 * 60 * 60 * 1000, // 24 hours
    condition: (ctx) =>
      typeof ctx.streakDays === "number" &&
      ctx.streakDays > 0 &&
      [3, 7, 14, 21, 30, 50, 100, 365].includes(ctx.streakDays),
    buildPayload: (ctx) => ({
      title: `🔥 ${ctx.streakDays}-Day Streak Unlocked!`,
      body: `Phenomenal consistency! You have studied ${ctx.streakDays} days consecutively.`,
      deepLink: "/home",
      actionLabel: "Keep Streak",
    }),
  },

  streak_freeze_used: {
    kind: "streak_freeze_used",
    category: "curriculum",
    cooldownMs: 24 * 60 * 60 * 1000,
    condition: (ctx) => Boolean(ctx.metadata?.streakFreezeUsed),
    buildPayload: () => ({
      title: "🛡️ Streak Freeze Activated",
      body: "Your study streak was protected for today. Continue studying tomorrow to keep it intact!",
      deepLink: "/home",
      actionLabel: "Continue",
    }),
  },

  study_reminder: {
    kind: "study_reminder",
    category: "curriculum",
    cooldownMs: 20 * 60 * 60 * 1000, // 20 hours
    condition: (ctx) => ctx.preferences?.studyReminders !== false,
    buildPayload: () => ({
      title: "📚 Today's Study Target Awaits",
      body: "Keep your momentum going! Spend a few minutes reviewing your core topics today.",
      deepLink: "/home",
      actionLabel: "Study Now",
    }),
  },

  quiz_completed: {
    kind: "quiz_completed",
    category: "curriculum",
    condition: (ctx) => Boolean(ctx.metadata?.quizScore !== undefined),
    buildPayload: (ctx) => ({
      title: "Quiz Evaluation Complete",
      body: `Your quiz results${ctx.metadata?.quizTitle ? ` for ${ctx.metadata.quizTitle}` : ""} are ready to review.`,
      deepLink: (ctx.metadata?.quizResultUrl as string) || "/quiz",
      actionLabel: "View Results",
    }),
  },

  new_content: {
    kind: "new_content",
    category: "curriculum",
    cooldownMs: 12 * 60 * 60 * 1000,
    condition: (ctx) => Boolean(ctx.metadata?.newContentTitle),
    buildPayload: (ctx) => ({
      title: "📖 New Learning Material Available",
      body: (ctx.metadata?.newContentTitle as string) || "New high-yield study notes have been added.",
      deepLink: (ctx.metadata?.contentUrl as string) || "/curriculum",
      actionLabel: "Explore",
    }),
  },

  ai_insight_ready: {
    kind: "ai_insight_ready",
    category: "ai",
    condition: (ctx) => Boolean(ctx.metadata?.insightReady),
    buildPayload: () => ({
      title: "💡 Verner AI Study Insights Ready",
      body: "Verner analyzed your practice questions and identified recommended review topics.",
      deepLink: "/home",
      actionLabel: "See Insights",
    }),
  },

  ai_deep_dive_ready: {
    kind: "ai_deep_dive_ready",
    category: "ai",
    condition: (ctx) => Boolean(ctx.metadata?.deepDiveReady),
    buildPayload: (ctx) => ({
      title: "🔬 Concept Deep Dive Ready",
      body: `Your in-depth explanation${ctx.metadata?.topic ? ` on ${ctx.metadata.topic}` : ""} has finished generating.`,
      deepLink: (ctx.metadata?.deepDiveUrl as string) || "/ai",
      actionLabel: "Read Deep Dive",
    }),
  },

  system_notice: {
    kind: "system_notice",
    category: "system",
    condition: () => true,
    buildPayload: (ctx) => ({
      title: (ctx.metadata?.noticeTitle as string) || "System Announcement",
      body: (ctx.metadata?.noticeBody as string) || "A new announcement has been published to the student board.",
      deepLink: (ctx.metadata?.noticeUrl as string) || "/notice",
      actionLabel: "Read Notice",
    }),
  },

  system_maintenance: {
    kind: "system_maintenance",
    category: "system",
    cooldownMs: 6 * 60 * 60 * 1000,
    condition: () => true,
    buildPayload: (ctx) => ({
      title: "🛠️ Scheduled Platform Maintenance",
      body: (ctx.metadata?.maintenanceDetails as string) || "Routine platform maintenance is scheduled.",
      deepLink: "/home",
      actionLabel: "Details",
    }),
  },

  community_activity: {
    kind: "community_activity",
    category: "system",
    condition: () => true,
    buildPayload: (ctx) => ({
      title: (ctx.metadata?.noticeTitle as string) || "Community update",
      body: (ctx.metadata?.noticeBody as string) || "Something new happened in the community.",
      deepLink: (ctx.metadata?.deepLink as string) || "/ai/community",
      actionLabel: "Open",
    }),
  },

  plan_upgrade: {
    kind: "plan_upgrade",
    category: "account",
    cooldownMs: 24 * 60 * 60 * 1000,
    condition: (ctx) => {
      const role = typeof ctx.metadata?.role === "string" ? ctx.metadata.role.toLowerCase() : "member";
      const plan = typeof ctx.metadata?.plan === "string" ? ctx.metadata.plan.toLowerCase() : "member";
      return role !== "owner" && plan !== "pro";
    },
    buildPayload: () => ({
      title: "Upgrade your plan",
      body: "Upgrade your plan and improve your access to notes, labs, and Verner AI.",
      deepLink: "/plans",
      actionLabel: "View Plans",
    }),
  },

  feature_ai_veer: {
    kind: "feature_ai_veer",
    category: "ai",
    cooldownMs: 24 * 60 * 60 * 1000,
    condition: () => true,
    buildPayload: () => ({
      title: "Verner AI is ready",
      body: "Ask doubts, solve math, and build diagrams with Verner AI.",
      deepLink: "/ai",
      actionLabel: "Open Verner AI",
    }),
  },

  feature_notes_streams: {
    kind: "feature_notes_streams",
    category: "curriculum",
    cooldownMs: 24 * 60 * 60 * 1000,
    condition: () => true,
    buildPayload: () => ({
      title: "All unit notes & PDFs",
      body: "Open NEB Class 11–12 notes and direct solution streams.",
      deepLink: "/resources",
      actionLabel: "Open Resources",
    }),
  },

  feature_practice_exams: {
    kind: "feature_practice_exams",
    category: "curriculum",
    cooldownMs: 24 * 60 * 60 * 1000,
    condition: () => true,
    buildPayload: () => ({
      title: "Practice PYQs & quizzes",
      body: "Try NEB past papers, CEE sets, and instant mock tests.",
      deepLink: "/practice",
      actionLabel: "Practice Now",
    }),
  },

  feature_periodic_labs: {
    kind: "feature_periodic_labs",
    category: "curriculum",
    cooldownMs: 24 * 60 * 60 * 1000,
    condition: () => true,
    buildPayload: () => ({
      title: "Periodic Table & Labs",
      body: "Explore the interactive periodic table, formulas, and labs.",
      deepLink: "/periodic-table",
      actionLabel: "Explore",
    }),
  },

  feature_community: {
    kind: "feature_community",
    category: "system",
    cooldownMs: 24 * 60 * 60 * 1000,
    condition: () => true,
    buildPayload: () => ({
      title: "Student community",
      body: "Discuss doubts and study with NEB peers.",
      deepLink: "/ai/community",
      actionLabel: "Join Chat",
    }),
  },
};
