import { runPathfinder, sourceNodeToDataset, SAMPLE_CATALOGUE } from "@workspace/pathfinder";

// FIELD TEST #3 — multi-authority recommendation.
// Proves Pathfinder recommends MULTIPLE operator-approved external authorities
// (FRED + BLS) for a single challenge, by concept match — no hardcoding, no
// ingestion. Recommendation merge only.

const API = process.env.PATHFINDER_API_BASE ?? "http://localhost:80/api";
const CHALLENGE = "Why is US inflation falling while employment remains resilient?";

// Catalogues that ship in the built-in SAMPLE_CATALOGUE — everything else is an
// operator-approved external authority.
const BUILTIN_SOURCES = new Set(SAMPLE_CATALOGUE.map(d => d.source));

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

console.log("── Approved external sources in catalogue ──");
for (const s of approved) {
  console.log(`  • ${s.sourceCatalogue} — ${s.authority} | tags=[${s.tags.join(", ")}]`);
}

// 2. Merge built-in + approved exactly like AETHER buildCatalogue, then recommend.
const merged = [...SAMPLE_CATALOGUE, ...approved.map(sourceNodeToDataset)];
const result = runPathfinder({ challenge: CHALLENGE }, { catalogue: merged });

const externalRecs = result.recommendedDatasets.filter(d => !BUILTIN_SOURCES.has(d.source));
const fred = result.recommendedDatasets.find(d => d.source === "FRED");
const bls = result.recommendedDatasets.find(d => d.source === "BLS");

console.log(`\n── Challenge ──\n  ${CHALLENGE}`);
console.log("\n── Recommendations (merged catalogue) ──");
result.recommendedDatasets.forEach(d => {
  const tag = BUILTIN_SOURCES.has(d.source) ? "built-in" : "EXTERNAL";
  console.log(`  [score ${d.score}] (${tag}) ${d.source} :: ${d.title}`);
  console.log(`        reasons: ${d.reason.join(" | ")}`);
});

console.log(`\n── External authorities surfaced: ${externalRecs.length} ──`);
externalRecs.forEach(d => console.log(`  ✓ ${d.source} — ${d.title} [score ${d.score}]`));

console.log("\n── Assertions ──");
assert(approved.some(s => s.sourceCatalogue === "FRED"), "FRED exists in approved catalogue");
assert(approved.some(s => s.sourceCatalogue === "BLS"), "BLS exists in approved catalogue");
assert(!!fred, "FRED surfaces in recommendations");
assert(!!bls, "BLS surfaces in recommendations");
assert(externalRecs.length >= 2, "two or more EXTERNAL authorities surface for one challenge");
assert(
  (bls?.reason ?? []).some(r => /employment/i.test(r)),
  "BLS matched via the employment concept (not geography)",
);

console.log(
  `\n── Verdict ──\n  ${failed === 0 ? "PASS — multi-authority recommendation validated" : `FAIL — ${failed} assertion(s) failed`}`,
);
if (failed > 0) process.exit(1);
