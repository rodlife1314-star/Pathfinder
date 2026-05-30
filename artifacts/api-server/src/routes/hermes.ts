import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, hermesPatchesTable, specsTable } from "@workspace/db";
import {
  ListHermesPatchesQueryParams,
  ListHermesPatchesResponse,
  ProposeHermesPatchesBody,
  UpdateHermesPatchParams,
  UpdateHermesPatchBody,
  UpdateHermesPatchResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/hermes/patches", async (req, res): Promise<void> => {
  const query = ListHermesPatchesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let patches;
  const { specId, status } = query.data;
  if (specId && status) {
    patches = await db
      .select()
      .from(hermesPatchesTable)
      .where(and(eq(hermesPatchesTable.specId, specId), eq(hermesPatchesTable.status, status)));
  } else if (specId) {
    patches = await db
      .select()
      .from(hermesPatchesTable)
      .where(eq(hermesPatchesTable.specId, specId));
  } else if (status) {
    patches = await db
      .select()
      .from(hermesPatchesTable)
      .where(eq(hermesPatchesTable.status, status));
  } else {
    patches = await db.select().from(hermesPatchesTable);
  }

  res.json(ListHermesPatchesResponse.parse(patches));
});

router.post("/hermes/patches", async (req, res): Promise<void> => {
  const body = ProposeHermesPatchesBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const now = Date.now();
  const insertValues = body.data.patches.map((patch, i) => ({
    id: `patch_${now}_${i}_${Math.random().toString(36).slice(2, 6)}`,
    specId: body.data.specId,
    patchType: patch.patchType,
    proposedValue: patch.proposedValue,
    currentValue: patch.currentValue ?? null,
    doctrineWeight: patch.doctrineWeight,
    lensId: patch.lensId,
    rationale: patch.rationale,
    status: "PENDING" as const,
  }));

  const created = await db
    .insert(hermesPatchesTable)
    .values(insertValues)
    .returning();

  res.status(201).json(ListHermesPatchesResponse.parse(created));
});

router.patch("/hermes/patches/:patchId", async (req, res): Promise<void> => {
  const params = UpdateHermesPatchParams.safeParse(req.params);
  const body = UpdateHermesPatchBody.safeParse(req.body);

  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [patch] = await db
    .select()
    .from(hermesPatchesTable)
    .where(eq(hermesPatchesTable.id, params.data.patchId));

  if (!patch) {
    res.status(404).json({ error: "Patch not found" });
    return;
  }
  if (patch.status !== "PENDING") {
    res.status(409).json({ error: `Patch already ${patch.status.toLowerCase()}` });
    return;
  }

  const now = new Date();

  const trajectory = {
    trajectoryType: "HERMES_PATCH_DECISION",
    patchId: patch.id,
    specId: patch.specId,
    patchType: patch.patchType,
    doctrineWeight: patch.doctrineWeight,
    lensId: patch.lensId,
    proposedValue: patch.proposedValue,
    operatorEdit: body.data.operatorEdit ?? null,
    decision: body.data.status,
    operatorNote: body.data.operatorNote ?? null,
    decidedAt: now.toISOString(),
  };

  if (body.data.status === "APPROVED") {
    const [spec] = await db
      .select()
      .from(specsTable)
      .where(eq(specsTable.id, patch.specId));

    if (!spec) {
      res.status(404).json({ error: "Spec not found for this patch" });
      return;
    }

    const currentExt = (spec.extendedData ?? {}) as Record<string, unknown>;
    const finalValue =
      body.data.operatorEdit !== undefined && body.data.operatorEdit !== null
        ? body.data.operatorEdit
        : patch.proposedValue;

    const updatedExt = applyPatch(currentExt, patch.patchType, finalValue);
    const bumpedVersion = bumpVersion(spec.version);

    await db.transaction(async (tx) => {
      await tx
        .update(specsTable)
        .set({
          extendedData: updatedExt as typeof spec.extendedData,
          version: bumpedVersion,
        })
        .where(eq(specsTable.id, patch.specId));

      await tx
        .update(hermesPatchesTable)
        .set({
          status: "APPROVED",
          decisionBy: "Operator",
          decisionAt: now,
          operatorEdit: body.data.operatorEdit ?? null,
          operatorNote: body.data.operatorNote ?? null,
          trajectory,
        })
        .where(eq(hermesPatchesTable.id, patch.id));
    });
  } else {
    await db
      .update(hermesPatchesTable)
      .set({
        status: body.data.status,
        decisionBy: "Operator",
        decisionAt: now,
        operatorNote: body.data.operatorNote ?? null,
        trajectory,
      })
      .where(eq(hermesPatchesTable.id, patch.id));
  }

  const [updated] = await db
    .select()
    .from(hermesPatchesTable)
    .where(eq(hermesPatchesTable.id, patch.id));

  res.json(UpdateHermesPatchResponse.parse(updated));
});

function bumpVersion(version: string): string {
  const parts = version.split(".");
  if (parts.length === 2) return `${parts[0]}.${parts[1]}.1`;
  if (parts.length >= 3)
    return `${parts[0]}.${parts[1]}.${parseInt(parts[2], 10) + 1}`;
  return `${version}.1`;
}

function applyPatch(
  current: Record<string, unknown>,
  patchType: string,
  value: unknown,
): Record<string, unknown> {
  const ext = { ...current };
  switch (patchType) {
    case "timeLaw":
      ext.timeLaw = { ...(ext.timeLaw as object ?? {}), ...(value as object) };
      break;
    case "platingWindow":
      ext.timeLaw = {
        ...(ext.timeLaw as object ?? {}),
        platingWindow: value,
      };
      break;
    case "miseEnPlace":
      ext.mep = value;
      break;
    case "passSignals":
      ext.binaryPassSignals = value;
      break;
    case "rejectSignals":
      ext.rejectSignals = value;
      break;
    case "recoveryMove":
      ext.recoveryMove = value;
      break;
    case "preServiceChecks":
      ext.preServiceChecks = value;
      break;
    case "serviceStandard":
      ext.serviceStandard = value;
      break;
    case "classicReference":
      ext.classicReference = value;
      break;
    case "doctrineNotes":
      ext.doctrineNotes = value;
      break;
  }
  return ext;
}

export default router;
