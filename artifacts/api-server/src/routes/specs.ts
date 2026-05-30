import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, specsTable } from "@workspace/db";
import {
  ListSpecsQueryParams,
  GetSpecParams,
  CreateSpecBody,
  ListSpecsResponse,
  GetSpecResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/specs", async (req, res): Promise<void> => {
  const query = ListSpecsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }
  let specs;
  if (query.data.engineId) {
    specs = await db.select().from(specsTable).where(eq(specsTable.engineId, query.data.engineId));
  } else {
    specs = await db.select().from(specsTable);
  }
  res.json(ListSpecsResponse.parse(specs));
});

router.post("/specs", async (req, res): Promise<void> => {
  const body = CreateSpecBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const id = `spec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const [spec] = await db.insert(specsTable).values({ id, ...body.data }).returning();
  res.status(201).json(GetSpecResponse.parse(spec));
});

router.get("/specs/:specId", async (req, res): Promise<void> => {
  const params = GetSpecParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [spec] = await db.select().from(specsTable).where(eq(specsTable.id, params.data.specId));
  if (!spec) {
    res.status(404).json({ error: "Spec not found" });
    return;
  }
  res.json(GetSpecResponse.parse(spec));
});

export default router;
