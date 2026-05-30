import assert from "node:assert/strict";
import { runPathfinder } from "@workspace/pathfinder";

const input = { challenge: "Why is temporary accommodation pressure increasing in Newham?" };

const result = runPathfinder(input);

console.log("=== PATHFINDER v0.1 — Newham end-to-end ===");
console.log("Input:", JSON.stringify(input));
console.log(JSON.stringify(result, null, 2));

console.log("\n=== Assertions ===");

assert.deepEqual(
  result.keywords,
  ["housing", "temporary accommodation", "population", "homelessness"],
  "keywords must match the expected Newham set in order",
);
console.log("✓ keywords");

assert.ok(result.hypotheses.length >= 2 && result.hypotheses.length <= 5, "hypotheses must number 2–5");
for (const expected of [
  "Housing supply growth is slower than demand growth",
  "Affordability pressures are increasing homelessness",
  "Population growth exceeds available housing stock",
]) {
  assert.ok(result.hypotheses.includes(expected), `hypotheses must include: ${expected}`);
}
console.log("✓ hypotheses (2–5, includes the three expected)");

for (const expected of ["Housing completions", "Population projections", "Temporary accommodation statistics"]) {
  assert.ok(result.evidenceRequired.includes(expected), `evidenceRequired must include: ${expected}`);
}
assert.ok(
  result.evidenceRequired.some(e => /waiting list/i.test(e)),
  "evidenceRequired must include a waiting-list item",
);
console.log("✓ evidenceRequired");

assert.ok(result.recommendedDatasets.length >= 1 && result.recommendedDatasets.length <= 8, "1–8 recommendations");
for (const rec of result.recommendedDatasets) {
  assert.ok(rec.score >= 0 && rec.score <= 100, `score in 0–100: ${rec.title}`);
  assert.equal(typeof rec.source, "string", `source is a string: ${rec.title}`);
}
const scores = result.recommendedDatasets.map(r => r.score);
assert.deepEqual(scores, [...scores].sort((a, b) => b - a), "recommendations sorted by score desc");
assert.ok(result.recommendedDatasets[0].score >= 90, "top recommendation must score >= 90");
const titles = result.recommendedDatasets.map(r => r.title);
assert.ok(titles.includes("Temporary Accommodation Statistics"), "TA Statistics must be recommended");
assert.ok(!titles.includes("Jobs and Job Density"), "irrelevant Jobs dataset must be filtered out");
console.log("✓ recommendedDatasets (scored, sorted, relevant)");

// Dataset traceability: every recommendation must carry id, reason bullets, and
// a direct URL (operator-decides gate — Pathfinder recommends, never ingests).
for (const rec of result.recommendedDatasets) {
  assert.ok(rec.id.length > 0, `recommendation must have an id: ${rec.title}`);
  assert.ok(Array.isArray(rec.reason) && rec.reason.length > 0, `reason bullets required: ${rec.title}`);
  assert.equal(rec.reason.length, new Set(rec.reason).size, `reason bullets must be de-duplicated: ${rec.title}`);
  assert.ok(typeof rec.url === "string" && /^https?:\/\//.test(rec.url ?? ""), `direct dataset URL required: ${rec.title}`);
}
console.log("✓ traceability (id, deduped reason, direct URL)");

// Soundness regression guard: hypothesis support must be selective, not blanket.
// The homelessness dataset must NOT claim support for every hypothesis just
// because it shares the generic "housing" anchor.
const homelessness = result.recommendedDatasets.find(r => r.title === "Statutory Homelessness Statistics");
assert.ok(homelessness, "Statutory Homelessness Statistics must be recommended");
const hypothesisReasons = homelessness!.reason.filter(r => r.startsWith("Supports Hypothesis"));
assert.ok(
  hypothesisReasons.length >= 1 && hypothesisReasons.length < result.hypotheses.length,
  `hypothesis support must be selective, got ${hypothesisReasons.length}/${result.hypotheses.length}`,
);
console.log("✓ hypothesis support is selective (no blanket over-claiming)");

console.log("\nALL ASSERTIONS PASSED ✓");
