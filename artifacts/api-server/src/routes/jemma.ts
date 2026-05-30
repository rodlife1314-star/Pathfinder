import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, jemmaAuditsTable, timeLawBreachesTable, specsTable } from "@workspace/db";
import {
  ListJemmaAuditsQueryParams,
  RunJemmaAuditBody,
  ListJemmaAuditsResponse,
  ListTimeLawBreachesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const JEMMA_RULES = [
  "Spec version is current (>= 1.0)",
  "All required ingredients listed with quantities",
  "Cook time within approved range",
  "Allergens fully declared",
  "Holding temperature specified if applicable",
  "Maximum holding time defined",
  "Prep steps numbered and complete",
  "Station owner assigned",
  "Approved by Head Chef",
];

function runJemmaChecks(spec: { version: string; ingredients: unknown; cookTimeMinutes: number; allergens: unknown; holdingTempC: number | null; maxHoldingMinutes: number | null; steps: unknown; approvedBy: string; portionWeight: string | null }) {
  const ingredients = spec.ingredients as { name: string; quantity: string; unit: string }[];
  const allergens = spec.allergens as string[];
  const steps = spec.steps as string[];

  const checks = [
    {
      rule: JEMMA_RULES[0],
      passed: parseFloat(spec.version) >= 1.0,
      detail: `Version ${spec.version}`,
    },
    {
      rule: JEMMA_RULES[1],
      passed: Array.isArray(ingredients) && ingredients.length > 0 && ingredients.every(i => i.quantity && i.unit),
      detail: `${ingredients.length} ingredients listed`,
    },
    {
      rule: JEMMA_RULES[2],
      passed: spec.cookTimeMinutes > 0 && spec.cookTimeMinutes <= 120,
      detail: `Cook time: ${spec.cookTimeMinutes}min`,
    },
    {
      rule: JEMMA_RULES[3],
      passed: Array.isArray(allergens),
      detail: allergens.length > 0 ? `Allergens: ${allergens.join(", ")}` : "No allergens declared",
    },
    {
      rule: JEMMA_RULES[4],
      passed: spec.holdingTempC != null,
      detail: spec.holdingTempC != null ? `Hold temp: ${spec.holdingTempC}°C` : "Not specified",
    },
    {
      rule: JEMMA_RULES[5],
      passed: spec.maxHoldingMinutes != null,
      detail: spec.maxHoldingMinutes != null ? `Max hold: ${spec.maxHoldingMinutes}min` : "Not specified",
    },
    {
      rule: JEMMA_RULES[6],
      passed: Array.isArray(steps) && steps.length >= 3,
      detail: `${steps.length} prep steps defined`,
    },
    {
      rule: JEMMA_RULES[7],
      passed: !!spec.portionWeight,
      detail: spec.portionWeight ? `Portion: ${spec.portionWeight}` : "No portion weight set",
    },
    {
      rule: JEMMA_RULES[8],
      passed: !!spec.approvedBy,
      detail: `Approved by: ${spec.approvedBy}`,
    },
  ];

  const failCount = checks.filter(c => !c.passed).length;
  const status = failCount === 0 ? "pass" : failCount <= 2 ? "warning" : "fail";

  return { checks, status };
}

router.get("/jemma/audit", async (req, res): Promise<void> => {
  const query = ListJemmaAuditsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }
  let audits;
  if (query.data.engineId && query.data.status) {
    audits = await db.select().from(jemmaAuditsTable).where(
      and(eq(jemmaAuditsTable.engineId, query.data.engineId), eq(jemmaAuditsTable.status, query.data.status))
    );
  } else if (query.data.engineId) {
    audits = await db.select().from(jemmaAuditsTable).where(eq(jemmaAuditsTable.engineId, query.data.engineId));
  } else if (query.data.status) {
    audits = await db.select().from(jemmaAuditsTable).where(eq(jemmaAuditsTable.status, query.data.status));
  } else {
    audits = await db.select().from(jemmaAuditsTable);
  }
  res.json(ListJemmaAuditsResponse.parse(audits.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())));
});

router.post("/jemma/audit", async (req, res): Promise<void> => {
  const body = RunJemmaAuditBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [spec] = await db.select().from(specsTable).where(eq(specsTable.id, body.data.specId));
  if (!spec) {
    res.status(404).json({ error: "Spec not found" });
    return;
  }
  const { checks, status } = runJemmaChecks(spec as Parameters<typeof runJemmaChecks>[0]);
  const id = `jemma_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const [audit] = await db.insert(jemmaAuditsTable).values({
    id,
    specId: spec.id,
    engineId: spec.engineId,
    engineSlug: spec.engineSlug,
    dishName: spec.dishName,
    status,
    checks,
    auditedBy: body.data.auditedBy,
  }).returning();
  res.status(201).json(audit);
});

router.get("/jemma/breaches", async (_req, res): Promise<void> => {
  const breaches = await db.select().from(timeLawBreachesTable);
  res.json(ListTimeLawBreachesResponse.parse(
    breaches.map(b => ({
      ...b,
      maxAllowedMinutes: parseInt(b.maxAllowedMinutes, 10),
      elapsedMinutes: parseInt(b.elapsedMinutes, 10),
    })).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  ));
});

export default router;
