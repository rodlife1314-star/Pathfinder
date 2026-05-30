import { runPathfinder, sourceNodeToDataset, SAMPLE_CATALOGUE } from "@workspace/pathfinder";

// FIELD TEST #2 — recommendation-merge validation.
// Proves an operator-approved source (FRED) surfaces in recommendations
// *because* it lives in the approved catalogue — not because Pathfinder is
// hard-coded for it. No ingestion, no dataset reads: recommendation merge only.

const API = process.env.PATHFINDER_API_BASE ?? "http://localhost:80/api";
const CHALLENGE = "Why is US inflation falling while employment remains resilient?";

let failed = 0;
function assert(cond: boolean, msg: string): void {
  if (!cond) {
    console.error(`✗ ${msg}`);
    failed += 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

// 1. Pull the LIVE approved catalogue from the API — identical shape to the UI hook.
const resp = await fetch(`${API}/pathfinder/sources`);
if (!resp.ok) {
  throw new Error(`GET ${API}/pathfinder/sources failed: ${resp.status} ${resp.statusText}`);
}
const approved = (await resp.json()) as Array<Parameters<typeof sourceNodeToDataset>[0]>;

console.log("── Approved sources in catalogue ──");
for (const s of approved) {
  console.log(
    `  • ${s.sourceCatalogue} — ${s.authority} | tags=[${s.tags.join(", ")}] | status=${(s as { status?: string }).status}`,
  );
}

// 2. Baseline: built-in (London-specific) catalogue ONLY.
const baseline = runPathfinder({ challenge: CHALLENGE }, { catalogue: SAMPLE_CATALOGUE });
const baselineHasFred = baseline.recommendedDatasets.some(d => d.source === "FRED");

// 3. Merged catalogue: built-in + approved sources (exactly what AETHER buildCatalogue does).
const merged = [...SAMPLE_CATALOGUE, ...approved.map(sourceNodeToDataset)];
const withFred = runPathfinder({ challenge: CHALLENGE }, { catalogue: merged });
const fred = withFred.recommendedDatasets.find(d => d.source === "FRED");

console.log(`\n── Challenge ──\n  ${CHALLENGE}`);
console.log(`\n── Keywords ──\n  ${withFred.keywords.join(", ")}`);
console.log("\n── Hypotheses ──");
withFred.hypotheses.forEach((h, i) => console.log(`  ${i + 1}. ${h}`));

console.log("\n── [A] Baseline (built-in catalogue only) ──");
console.log(`  FRED present? ${baselineHasFred}`);

console.log("\n── [B] Merged (built-in + approved) recommendations ──");
withFred.recommendedDatasets.forEach(d => {
  console.log(`  [score ${d.score}] ${d.source} :: ${d.title}`);
  console.log(`        reasons: ${d.reason.join(" | ")}`);
});

console.log("\n── FRED recommendation node ──");
console.log(JSON.stringify(fred, null, 2));

console.log("\n── Assertions ──");
assert(approved.some(s => s.sourceCatalogue === "FRED"), "FRED exists in approved catalogue");
assert(baselineHasFred === false, "FRED is NOT in built-in catalogue (merge is required)");
assert(!!fred, "FRED surfaces in recommendations once merged");
assert((fred?.score ?? 0) >= 30, "FRED clears the recommendation score threshold");
assert(
  (fred?.reason ?? []).some(r => /employment/i.test(r)),
  "FRED matched via the employment concept (not London geography)",
);

console.log(`\n── Verdict ──\n  ${failed === 0 ? "PASS — recommendation-merge validated" : `FAIL — ${failed} assertion(s) failed`}`);
if (failed > 0) process.exit(1);
