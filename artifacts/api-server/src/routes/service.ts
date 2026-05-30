import { Router, type IRouter } from "express";
import { db, serviceModeTable, enginesTable, signalsTable, timeLawBreachesTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import {
  SetServiceModeBody,
  GetServiceModeResponse,
  SetServiceModeResponse,
  GetDashboardSummaryResponse,
} from "@workspace/api-zod";

const SINGLETON_ID = "current";

const router: IRouter = Router();

router.get("/service/mode", async (_req, res): Promise<void> => {
  const [mode] = await db.select().from(serviceModeTable).where(eq(serviceModeTable.id, SINGLETON_ID));
  if (!mode) {
    const defaultMode = { id: SINGLETON_ID, mode: "service", setBy: "System", setAt: new Date() };
    await db.insert(serviceModeTable).values(defaultMode).onConflictDoNothing();
    res.json(GetServiceModeResponse.parse(defaultMode));
    return;
  }
  res.json(GetServiceModeResponse.parse(mode));
});

router.patch("/service/mode", async (req, res): Promise<void> => {
  const body = SetServiceModeBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [existing] = await db.select().from(serviceModeTable).where(eq(serviceModeTable.id, SINGLETON_ID));
  let mode;
  if (existing) {
    [mode] = await db.update(serviceModeTable).set({ mode: body.data.mode, setBy: body.data.setBy, setAt: new Date() }).where(eq(serviceModeTable.id, SINGLETON_ID)).returning();
  } else {
    [mode] = await db.insert(serviceModeTable).values({ id: SINGLETON_ID, mode: body.data.mode, setBy: body.data.setBy }).returning();
  }
  res.json(SetServiceModeResponse.parse(mode));
});

router.get("/service/dashboard", async (_req, res): Promise<void> => {
  const [modeRow] = await db.select().from(serviceModeTable).where(eq(serviceModeTable.id, SINGLETON_ID));
  const currentMode = modeRow?.mode ?? "service";

  const engines = await db.select().from(enginesTable);
  const signals = await db.select().from(signalsTable);
  const breaches = await db.select().from(timeLawBreachesTable);

  const passSignals = signals.filter(s => s.type === "pass");
  const rejectSignals = signals.filter(s => s.type === "reject");
  const totalActiveItems = engines.reduce((sum, e) => sum + e.activeItemCount, 0);

  const engineSummaries = engines.map(engine => ({
    engineId: engine.id,
    engineSlug: engine.slug,
    name: engine.name,
    status: engine.status as "active" | "idle" | "holding" | "breach" | "offline",
    breachCount: breaches.filter(b => b.engineId === engine.id).length,
    passCount: passSignals.filter(s => s.engineId === engine.id).length,
    rejectCount: rejectSignals.filter(s => s.engineId === engine.id).length,
  }));

  const summary = {
    mode: currentMode as "service" | "prep" | "audit",
    totalActiveItems,
    totalBreaches: breaches.length,
    totalPassSignals: passSignals.length,
    totalRejectSignals: rejectSignals.length,
    engineSummaries,
  };

  res.json(GetDashboardSummaryResponse.parse(summary));
});

export default router;
