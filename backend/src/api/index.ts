import { Router } from "express";
import authRoutes from "./auth/index.js";
import aiRoutes, { quizHistoryRouter } from "./ai/index.js";
import contentRoutes from "./content/index.js";
import practiceRoutes from "./practice/index.js";
import userRoutes from "./user/index.js";
import socialRoutes from "./social/index.js";
import adminRoutes from "./admin/index.js";
import platformRoutes from "./platform/index.js";
import v2Router from "./v2/index.js";
import mobileRouter from "./mobile/index.js";
import { serveExam } from "./mobile/practice.js";
import accessRequestsRoutes from "./access-requests.js";
import loungeRouter from "./social/lounge.controller.js";
import connectionsRouter from "./social/connections.controller.js";
import periodicUnlockRouter from "./content/periodic-unlock.controller.js";
import revealRouter from "./content/reveal.controller.js";
import stateRouter from "./user/state.controller.js";

/**
 * Single composed /api router. More-specific mounts are registered before
 * catch-all domain groups so Express precedence matches the former flat
 * app.ts table (history-search before /ai, unlock before /periodic-table, etc.).
 */
const apiRouter = Router();

// Explicit precedence mounts (must win over nested domain catch-alls).
apiRouter.use("/ai-quiz-history", quizHistoryRouter);
apiRouter.use("/user-state", stateRouter);
apiRouter.use("/content", revealRouter);
apiRouter.use("/access-requests", accessRequestsRoutes);
apiRouter.use("/mobile/lounge", loungeRouter);
apiRouter.use("/mobile/connections", connectionsRouter);
apiRouter.use("/periodic-table/unlock", periodicUnlockRouter);

apiRouter.use("/v2", v2Router);
apiRouter.use("/mobile", mobileRouter);

// Compatibility alias: builds ≤ 2.2.0 call `/api/practice/exams/:slug` directly.
// Same handler as /api/mobile/practice/exams/:slug, so old installs stop hitting
// a 404 the day they open an exam.
apiRouter.get("/practice/exams/:slug", serveExam);

apiRouter.use("/auth", authRoutes);
apiRouter.use("/ai", aiRoutes);
apiRouter.use("/", socialRoutes);
apiRouter.use("/", practiceRoutes);
apiRouter.use("/", adminRoutes);
apiRouter.use("/", platformRoutes);
apiRouter.use("/", userRoutes);
apiRouter.use("/", contentRoutes);

export {
  authRoutes,
  aiRoutes,
  contentRoutes,
  practiceRoutes,
  userRoutes,
  socialRoutes,
  adminRoutes,
  platformRoutes,
};

export default apiRouter;
