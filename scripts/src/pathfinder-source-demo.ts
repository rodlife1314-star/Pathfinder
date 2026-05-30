import { inspectSource, sourceNodeToDataset, runPathfinder, SAMPLE_CATALOGUE } from "@workspace/pathfinder";

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    console.error(`✗ ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

// 1. FRED known-authority inspection (no network — registry path).
const fred = inspectSource({ url: "https://fred.stlouisfed.org/" });
console.log("\n── FRED inspection ──");
console.log(JSON.stringify(fred, null, 2));

assert(fred.authority === "Federal Reserve Bank of St. Louis", "FRED authority resolved");
assert(fred.sourceCatalogue === "FRED", "FRED catalogue resolved");
assert(fred.accessMethod === "api", "FRED access method is api");
assert(fred.status === "inspected", "FRED status is inspected (not auto-approved)");
assert(fred.createdBy === "operator", "FRED createdBy is operator");
assert(fred.id === "", "inspection does not assign an id (not persisted)");
assert(
  ["economics", "inflation", "interest rates", "employment", "monetary policy"].every(d =>
    fred.evidenceDomains.includes(d),
  ),
  "FRED economic evidence domains present",
);
assert(
  ["economy", "employment", "income"].every(t => fred.tags.includes(t)),
  "FRED reasoning concept tags present",
);

// 2. Approved source merges into the recommendation catalogue.
const approved = { ...fred, id: "src_fred", status: "approved" as const };
const dataset = sourceNodeToDataset(approved);
assert(dataset.source === "FRED", "mapped dataset source = catalogue");
assert(dataset.coverage === "Federal Reserve Bank of St. Louis", "mapped dataset coverage = authority");
assert(dataset.tags.includes("economy"), "mapped dataset carries concept tags");

const result = runPathfinder(
  { challenge: "How does the wider economy and employment affect housing demand?" },
  { catalogue: [...SAMPLE_CATALOGUE, dataset] },
);
const surfaced = result.recommendedDatasets.some(d => d.id === "src_fred");
console.log("\n── recommendation with FRED merged ──");
console.log(result.recommendedDatasets.map(d => `${d.id} (${d.score})`).join(", "));
assert(surfaced, "approved FRED source surfaces in recommendations for an economy/employment challenge");

// 3. London Datastore flow still resolves (regression guard).
const london = inspectSource({ url: "https://data.london.gov.uk/dataset/housing" });
assert(london.authority === "Greater London Authority", "London Datastore authority intact");
assert(london.sourceCatalogue === "London Datastore", "London Datastore catalogue intact");

// 4. Unknown host degrades gracefully with warnings, no crash.
const unknown = inspectSource({ url: "https://example.org/data.csv", contentType: "text/csv" });
assert(unknown.accessMethod === "csv", "csv access method detected from content type");
assert(unknown.inspectionWarnings.length > 0, "unknown source carries inspection warnings");

console.log(process.exitCode ? "\nFAILED" : "\nALL CHECKS PASSED");
