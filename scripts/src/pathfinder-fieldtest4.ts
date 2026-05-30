import { runPathfinder, sourceNodeToDataset, SAMPLE_CATALOGUE } from "@workspace/pathfinder";

// FIELD TEST #4 — macro evidence engine (competition-grade).
// Proves that, with the concept graph promoted to first-class macro concepts
// (inflation, interest rates, monetary policy, trade) and tier-1 authorities
// curated, a single rates/inflation challenge surfaces MULTIPLE independent
// macro authorities by reasoning — not geography, not hardcoding.
//
// This script drives the REAL operator flow end-to-end against the live API:
//   reset → inspect → operator-approve → catalogue → recommend.

const API = process.env.PATHFINDER_API_BASE ?? "http://localhost:80/api";
const CHALLENGE = "Why are interest rates staying higher while inflation is falling?";

// Tier-1 authorities the operator catalogues for this field test.
const SOURCES = [
  "https://fred.stlouisfed.org/",
  "https://www.bls.gov/",
  "https://www.bea.gov/",
  "https://www.bankofengland.co.uk/",
  "https://www.census.gov/",
  "https://www.imf.org/",
];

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

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const resp = await fetch(`${API}${path}`, init);
  if (!resp.ok) {
    throw new Error(`${init?.method ?? "GET"} ${API}${path} failed: ${resp.status} ${resp.statusText}`);
  }
  if (resp.status === 204) return undefined as T;
  return (await resp.json()) as T;
}

type ApprovedRow = Parameters<typeof sourceNodeToDataset>[0] & { id: string };

// 1. Reset the approved catalogue so the demo reflects the current concept graph.
console.log("── Resetting approved catalogue ──");
const existing = await api<ApprovedRow[]>("/pathfinder/sources");
for (const row of existing) {
  await api(`/pathfinder/sources/${row.id}`, { method: "DELETE" });
  console.log(`  − removed ${row.sourceCatalogue} (${row.id})`);
}

// 2. Operator flow: inspect each URL, then approve the inspected node verbatim.
console.log("\n── Inspect → operator-approve ──");
for (const url of SOURCES) {
  const node = await api<Record<string, unknown>>("/pathfinder/sources/inspect", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url }),
  });
  const approvedRow = await api<ApprovedRow>("/pathfinder/sources", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(node),
  });
  console.log(`  + ${approvedRow.sourceCatalogue} — ${approvedRow.authority} | tags=[${approvedRow.tags.join(", ")}]`);
}

// 3. Pull the LIVE approved catalogue (identical shape to the AETHER UI hook).
const approved = await api<ApprovedRow[]>("/pathfinder/sources");

// 4. Merge built-in + approved exactly like AETHER buildCatalogue, then recommend.
const merged = [...SAMPLE_CATALOGUE, ...approved.map(sourceNodeToDataset)];
const result = runPathfinder({ challenge: CHALLENGE }, { catalogue: merged });

console.log(`\n── Challenge ──\n  ${CHALLENGE}`);
console.log(`\n── Keywords ──\n  ${result.keywords.join(", ")}`);
console.log("\n── Hypotheses ──");
result.hypotheses.forEach((h, i) => console.log(`  ${i + 1}. ${h}`));

console.log("\n── Recommendations (merged catalogue) ──");
result.recommendedDatasets.forEach(d => {
  const tag = BUILTIN_SOURCES.has(d.source) ? "built-in" : "EXTERNAL";
  console.log(`  [score ${d.score}] (${tag}) ${d.source} :: ${d.title}`);
  console.log(`        reasons: ${d.reason.join(" | ")}`);
});

const bySource = (s: string) => result.recommendedDatasets.find(d => d.source === s);
const externalRecs = result.recommendedDatasets.filter(d => !BUILTIN_SOURCES.has(d.source));
const expected = ["FRED", "BLS", "BEA", "Bank of England", "IMF"];

console.log(`\n── External authorities surfaced: ${externalRecs.length} ──`);
externalRecs.forEach(d => console.log(`  ✓ ${d.source} — ${d.title} [score ${d.score}]`));

console.log("\n── Assertions ──");
assert(result.keywords.includes("interest rates"), "challenge activates the 'interest rates' concept");
assert(result.keywords.includes("inflation"), "challenge activates the 'inflation' concept");
assert(
  result.hypotheses.some(h => /interest rates|inflation|monetary/i.test(h)),
  "a macro hypothesis is generated (not housing fallback)",
);
for (const name of expected) {
  const rec = bySource(name);
  assert(!!rec, `${name} surfaces in recommendations`);
  assert(
    (rec?.reason ?? []).some(r => /interest rates|inflation/i.test(r)),
    `${name} matched via interest-rates / inflation reasoning`,
  );
}
assert(externalRecs.length >= 5, "five or more EXTERNAL macro authorities surface for one challenge");

console.log(
  `\n── Verdict ──\n  ${failed === 0 ? "PASS — macro evidence engine validated" : `FAIL — ${failed} assertion(s) failed`}`,
);
if (failed > 0) process.exit(1);
