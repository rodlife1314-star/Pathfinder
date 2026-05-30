import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, enginesTable } from "@workspace/db";
import {
  GetEngineParams,
  UpdateEngineStatusParams,
  UpdateEngineStatusBody,
  ListEnginesResponse,
  GetEngineResponse,
  UpdateEngineStatusResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/engines", async (_req, res): Promise<void> => {
  const engines = await db.select().from(enginesTable).orderBy(enginesTable.name);
  res.json(ListEnginesResponse.parse(engines));
});

router.get("/engines/:engineId", async (req, res): Promise<void> => {
  const params = GetEngineParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [engine] = await db.select().from(enginesTable).where(eq(enginesTable.id, params.data.engineId));
  if (!engine) {
    res.status(404).json({ error: "Engine not found" });
    return;
  }
  res.json(GetEngineResponse.parse(engine));
});

router.patch("/engines/:engineId", async (req, res): Promise<void> => {
  const params = UpdateEngineStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateEngineStatusBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const updateData: Partial<typeof enginesTable.$inferSelect> = {
    lastUpdated: new Date(),
  };
  if (body.data.status !== undefined) updateData.status = body.data.status;
  if (body.data.stationOwner !== undefined) updateData.stationOwner = body.data.stationOwner ?? null;
  if (body.data.prepCount !== undefined) updateData.prepCount = body.data.prepCount;
  if (body.data.holdingTimeMinutes !== undefined) updateData.holdingTimeMinutes = body.data.holdingTimeMinutes;

  const [engine] = await db.update(enginesTable).set(updateData).where(eq(enginesTable.id, params.data.engineId)).returning();
  if (!engine) {
    res.status(404).json({ error: "Engine not found" });
    return;
  }
  res.json(UpdateEngineStatusResponse.parse(engine));
});

export default router;
