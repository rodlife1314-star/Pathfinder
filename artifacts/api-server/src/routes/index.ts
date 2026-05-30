import { Router, type IRouter } from "express";
import healthRouter from "./health";
import enginesRouter from "./engines";
import specsRouter from "./specs";
import signalsRouter from "./signals";
import jemmaRouter from "./jemma";
import serviceRouter from "./service";
import prepRouter from "./prep";
import hermesRouter from "./hermes";
import pipelineRouter from "./pipeline";
import geminiRouter from "./gemini";
import aetherRouter from "./aether/index.js";
import pathfinderRouter from "./pathfinder";
import authRouter from "./auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use(enginesRouter);
router.use(specsRouter);
router.use(signalsRouter);
router.use(jemmaRouter);
router.use(serviceRouter);
router.use(prepRouter);
router.use(hermesRouter);
router.use(pipelineRouter);
router.use(geminiRouter);
router.use(aetherRouter);
router.use(pathfinderRouter);
router.use(authRouter);

export default router;
