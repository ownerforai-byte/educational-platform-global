import { Router } from "express";
import adminRouter from "./admin.controller.js";
import ownerRouter from "./owner.controller.js";
import controllerRouter from "./controller.controller.js";
import configRouter from "./config.controller.js";
import flagsRouter from "./flags.controller.js";
import killSwitchRouter from "./flags-kill-switch.js";
import historyRouter from "./flags-history.js";

const router = Router();

router.use("/admin", adminRouter);
router.use("/owner", ownerRouter);
router.use("/controller", controllerRouter);
router.use("/config", configRouter);
router.use("/flags", flagsRouter);
router.use("/flags", killSwitchRouter);
router.use("/flags", historyRouter);

export const adminRoutes = router;
export default router;
