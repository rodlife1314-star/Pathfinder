import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, signalsTable } from "@workspace/db";
import {
  ListSignalsQueryParams,
  CreateSignalBody,
  ListSignalsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/signals", async (req, res): Promise<void> => {
  const query = ListSignalsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }
  let signals;
  if (query.data.engineId && query.data.type) {
    signals = await db.select().from(signalsTable).where(
      and(eq(signalsTable.engineId, query.data.engineId), eq(signalsTable.type, query.data.type))
    );
  } else if (query.data.engineId) {
    signals = await db.select().from(signalsTable).where(eq(signalsTable.engineId, query.data.engineId));
  } else if (query.data.type) {
    signals = await db.select().from(signalsTable).where(eq(signalsTable.type, query.data.type));
  } else {
    signals = await db.select().from(signalsTable);
  }
  res.json(ListSignalsResponse.parse(signals.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())));
});

router.post("/signals", async (req, res): Promise<void> => {
  const body = CreateSignalBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const id = `sig_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const [signal] = await db.insert(signalsTable).values({ id, ...body.data }).returning();
  res.status(201).json(signal);
});

export default router;
