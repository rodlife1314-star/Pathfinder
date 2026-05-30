import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import multer from "multer";
import { db, aetherSourcesTable } from "@workspace/db";
import { ai } from "@workspace/integrations-gemini-ai";
import { parseSource, detectType, sha256 } from "./parser.js";

const router: IRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

// ─── list ─────────────────────────────────────────────────────────────────────
router.get("/aether/sources", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: aetherSourcesTable.id,
      sourceName: aetherSourcesTable.sourceName,
      sourceType: aetherSourcesTable.sourceType,
      originalFilename: aetherSourcesTable.originalFilename,
      hash: aetherSourcesTable.hash,
      ingestionStatus: aetherSourcesTable.ingestionStatus,
      fileSize: aetherSourcesTable.fileSize,
      lastQueriedAt: aetherSourcesTable.lastQueriedAt,
      createdAt: aetherSourcesTable.createdAt,
      errorMessage: aetherSourcesTable.errorMessage,
      metadata: aetherSourcesTable.metadata,
      // omit large fields from list
    })
    .from(aetherSourcesTable)
    .orderBy(aetherSourcesTable.createdAt);
  res.json(rows);
});

// ─── get single ──────────────────────────────────────────────────────────────
router.get("/aether/sources/:id", async (req, res): Promise<void> => {
  const [row] = await db
    .select()
    .from(aetherSourcesTable)
    .where(eq(aetherSourcesTable.id, req.params.id));
  if (!row) { res.status(404).json({ error: "Source not found" }); return; }
  res.json(row);
});

// ─── delete ───────────────────────────────────────────────────────────────────
router.delete("/aether/sources/:id", async (req, res): Promise<void> => {
  await db.delete(aetherSourcesTable).where(eq(aetherSourcesTable.id, req.params.id));
  res.status(204).send();
});

// ─── upload file ─────────────────────────────────────────────────────────────
router.post("/aether/sources/upload", upload.single("file"), async (req, res): Promise<void> => {
  if (!req.file) { res.status(400).json({ error: "No file provided" }); return; }

  const filename = req.file.originalname;
  const sourceType = detectType(filename);
  const id = randomUUID();
  const hash = sha256(req.file.buffer);

  // Insert as pending first
  await db.insert(aetherSourcesTable).values({
    id,
    sourceName: req.body.sourceName || filename,
    sourceType,
    originalFilename: filename,
    hash,
    fileSize: req.file.size,
    ingestionStatus: "processing",
  });

  // Parse async (fire and update)
  parseSource(sourceType, req.file.buffer, null)
    .then(async result => {
      await db.update(aetherSourcesTable)
        .set({
          extractedText: result.extractedText.slice(0, 100000),
          tables: result.tables,
          metadata: result.metadata,
          retrievableUnits: result.retrievableUnits.slice(0, 500),
          ingestionStatus: "ready",
        })
        .where(eq(aetherSourcesTable.id, id));
    })
    .catch(async err => {
      await db.update(aetherSourcesTable)
        .set({ ingestionStatus: "failed", errorMessage: String(err.message ?? err) })
        .where(eq(aetherSourcesTable.id, id));
    });

  const [row] = await db.select().from(aetherSourcesTable).where(eq(aetherSourcesTable.id, id));
  res.json(row);
});

// ─── ingest URL / GitHub ──────────────────────────────────────────────────────
router.post("/aether/sources/link", async (req, res): Promise<void> => {
  const { url, sourceName } = req.body as { url?: string; sourceName?: string };
  if (!url) { res.status(400).json({ error: "url is required" }); return; }

  const sourceType = url.includes("github.com") ? "github" : "url";
  const id = randomUUID();
  const hash = sha256(url);

  await db.insert(aetherSourcesTable).values({
    id,
    sourceName: sourceName || url.slice(0, 120),
    sourceType,
    originalFilename: url,
    hash,
    ingestionStatus: "processing",
  });

  parseSource(sourceType, null, url)
    .then(async result => {
      await db.update(aetherSourcesTable)
        .set({
          extractedText: result.extractedText.slice(0, 100000),
          tables: result.tables,
          metadata: result.metadata,
          retrievableUnits: result.retrievableUnits.slice(0, 500),
          ingestionStatus: "ready",
        })
        .where(eq(aetherSourcesTable.id, id));
    })
    .catch(async err => {
      await db.update(aetherSourcesTable)
        .set({ ingestionStatus: "failed", errorMessage: String(err.message ?? err) })
        .where(eq(aetherSourcesTable.id, id));
    });

  const [row] = await db.select().from(aetherSourcesTable).where(eq(aetherSourcesTable.id, id));
  res.json(row);
});

// ─── query ────────────────────────────────────────────────────────────────────
router.post("/aether/sources/:id/query", async (req, res): Promise<void> => {
  const [row] = await db
    .select()
    .from(aetherSourcesTable)
    .where(eq(aetherSourcesTable.id, req.params.id));

  if (!row) { res.status(404).json({ error: "Source not found" }); return; }
  if (row.ingestionStatus !== "ready") {
    res.status(422).json({ error: `Source ingestion status is "${row.ingestionStatus}" — cannot query yet` });
    return;
  }

  const { question } = req.body as { question?: string };
  if (!question) { res.status(400).json({ error: "question is required" }); return; }

  const allUnits = row.retrievableUnits ?? [];
  // Dataset-level statistics units are computed over the FULL dataset and must
  // always be present in context — they answer aggregate questions correctly.
  // Place them first and never let the slice drop them.
  const statUnits = allUnits.filter(u => u.type === "stat");
  const otherUnits = allUnits.filter(u => u.type !== "stat").slice(0, 40);
  const units = [...statUnits, ...otherUnits];
  const context = units.map(u => `[${u.type.toUpperCase()}${u.metadata?.page ? ` p.${u.metadata.page}` : u.metadata?.sheet ? ` sheet:${u.metadata.sheet}` : ""}] ${u.content}`).join("\n\n");

  const systemPrompt = `You are AETHER, the HERMES interpretation layer. You answer operator questions strictly from the provided source content.

OCTAGON GOVERNANCE RULES:
- G-1: Cite your source by name and hash prefix.
- G-2: Every claim must reference a retrievable unit.
- G-3: Do not infer beyond the source material.
- G-4: Declare confidence level (high/medium/low).
- G-5: Chain of custody must be explicit.
- G-6: For aggregate questions, answer ONLY from STAT units — they are computed over the ENTIRE dataset. STAT unit kinds and when to use them: "dataset-summary" (row/column counts, column types, dataset-wide date range); "column-statistic" (unique counts + value/frequency distribution for categorical columns); "numeric-statistic" (min, max, mean/average, median, std dev, sum for numeric columns — use for highest/lowest/average/median/spread questions); "date-range" (earliest, latest, range/span for date columns — use for earliest/latest/how-long questions); "temporal-trend" (counts over time, for trends/changes); "temporal-seasonality" (month/season patterns). TEXT/TABLE/SHEET sample units show only a few preview rows and MUST NOT be used to derive any totals, extremes, averages, rankings, ranges, trends, or seasonality. If NO STAT unit supports the aggregate being asked, you MUST refuse — state that the supporting evidence is unavailable rather than guessing or estimating. Always cite the specific STAT unit(s) used in your evidence chain.

Source: ${row.sourceName}
Type: ${row.sourceType}
SHA-256: ${row.hash}
Ingested: ${row.createdAt.toISOString()}

RETRIEVED CONTENT:
${context}`;

  const fullPrompt = `${systemPrompt}\n\nOPERATOR QUESTION: ${question}\n\nRespond in JSON with keys: answer, interpretation, evidence (array of strings citing unit content), confidence (high/medium/low), notes.`;

  try {
    const resp = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: fullPrompt });
    const raw = resp.text ?? "";
    let parsed: Record<string, unknown> = {};
    try {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>;
    } catch { /* use raw as answer */ }

    // Update last queried
    await db.update(aetherSourcesTable)
      .set({ lastQueriedAt: new Date() })
      .where(eq(aetherSourcesTable.id, row.id));

    const toStr = (v: unknown, fallback = ""): string =>
      typeof v === "string" ? v : v != null ? JSON.stringify(v) : fallback;

    res.json({
      answer: toStr(parsed.answer, raw),
      sourceId: row.id,
      sourceName: row.sourceName,
      interpretation: toStr(parsed.interpretation),
      evidence: Array.isArray(parsed.evidence)
        ? (parsed.evidence as unknown[]).map((e) => toStr(e))
        : [],
      confidence: toStr(parsed.confidence, "medium"),
      chainOfCustody: {
        sourceId: row.id,
        sourceName: row.sourceName,
        hash: row.hash,
        sourceType: row.sourceType,
        ingestedAt: row.createdAt,
        queriedAt: new Date().toISOString(),
        governanceGates: ["G-1", "G-2", "G-3", "G-4", "G-5", "G-6"],
      },
    });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

export default router;
