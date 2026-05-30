import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, prepItemsTable } from "@workspace/db";
import {
  ListPrepItemsQueryParams,
  GetPrepItemParams,
  UpdatePrepItemStateBody,
  ListPrepItemsResponse,
  GetPrepItemResponse,
  UpdatePrepItemStateResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/prep", async (req, res): Promise<void> => {
  const query = ListPrepItemsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }
  let items;
  if (query.data.engineId) {
    items = await db.select().from(prepItemsTable).where(eq(prepItemsTable.engineId, query.data.engineId));
  } else {
    items = await db.select().from(prepItemsTable);
  }
  res.json(ListPrepItemsResponse.parse(items));
});

router.get("/prep/:prepId", async (req, res): Promise<void> => {
  const params = GetPrepItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.select().from(prepItemsTable).where(eq(prepItemsTable.id, params.data.prepId));
  if (!item) {
    res.status(404).json({ error: "Prep item not found" });
    return;
  }
  res.json(GetPrepItemResponse.parse(item));
});

router.patch("/prep/:prepId", async (req, res): Promise<void> => {
  const params = GetPrepItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdatePrepItemStateBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [updated] = await db
    .update(prepItemsTable)
    .set({ state: body.data.state })
    .where(eq(prepItemsTable.id, params.data.prepId))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Prep item not found" });
    return;
  }
  res.json(UpdatePrepItemStateResponse.parse(updated));
});

export default router;
