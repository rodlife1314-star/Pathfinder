import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, sourceRecipesTable } from "@workspace/db";
import {
  ListPipelineSourcesQueryParams,
  ListPipelineSourcesResponse,
  GetPipelineSourceParams,
  GetPipelineSourceResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/pipeline/sources", async (req, res): Promise<void> => {
  const query = ListPipelineSourcesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { status, engineSlug, flag } = query.data;

  let rows = await (() => {
    if (status && engineSlug) {
      return db
        .select()
        .from(sourceRecipesTable)
        .where(
          and(
            eq(sourceRecipesTable.conversionStatus, status),
            eq(sourceRecipesTable.targetEngineSlug, engineSlug),
          ),
        );
    }
    if (status) {
      return db
        .select()
        .from(sourceRecipesTable)
        .where(eq(sourceRecipesTable.conversionStatus, status));
    }
    if (engineSlug) {
      return db
        .select()
        .from(sourceRecipesTable)
        .where(eq(sourceRecipesTable.targetEngineSlug, engineSlug));
    }
    return db.select().from(sourceRecipesTable);
  })();

  if (flag) {
    rows = rows.filter((r) => (r.flags as string[]).includes(flag));
  }

  res.json(
    ListPipelineSourcesResponse.parse({ records: rows, total: rows.length }),
  );
});

router.get("/pipeline/sources/:sourceId", async (req, res): Promise<void> => {
  const params = GetPipelineSourceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select()
    .from(sourceRecipesTable)
    .where(eq(sourceRecipesTable.id, params.data.sourceId));

  if (!row) {
    res.status(404).json({ error: "Source record not found" });
    return;
  }

  res.json(GetPipelineSourceResponse.parse(row));
});

export default router;
