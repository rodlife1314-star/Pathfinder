---
name: Pathfinder recommendation merge
description: How operator-approved sources reach recommendations — there is no server recommend endpoint.
---

# Pathfinder recommendation merge

Recommendation/recommendation-merge is **client-side only**. There is no server
endpoint that runs `runPathfinder`. The AETHER UI fetches approved sources
(`GET /api/pathfinder/sources`), maps each through `sourceNodeToDataset`, and
concatenates them onto `SAMPLE_CATALOGUE` (`buildCatalogue`) before calling
`runPathfinder({ challenge }, { catalogue })`. To validate merge behaviour
headlessly, replicate that concat — don't look for a server route.

**Why:** an approved source only "surfaces because it's in the catalogue" if the
merge happens; the persistence layer (DB row) is separate from the scoring layer.

**How to apply:**
- A source scores only when its `tags` are valid concept IDs (`CONCEPT_BY_ID`);
  `normalizeTags` already filters invalid tags at persist time.
- Concept activation is shallow: a challenge activates `direct` concepts (alias
  hit) plus their `related` one hop out as `expanded`. Two-hop relations do NOT
  activate. So a source's tag must match a direct or one-hop-related concept.
- Default `minScore` is 30; a single direct topic match (weight 30) is enough.
- Reproducible checks: `scripts/src/pathfinder-fieldtest2.ts` (single-authority
  merge) and `pathfinder-fieldtest3.ts` (multi-authority). Run via
  `pnpm --filter @workspace/scripts run demo:pathfinder-fieldtest{2,3}`.

**Editing the lib:** `@workspace/pathfinder` `exports` `./src/index.ts` directly
(no dist consumed at runtime). The api-server bundles it via esbuild and tsx
scripts transpile from source, so a source edit needs only an **api-server
workflow restart** to take effect — no `tsc --build` / lib rebuild required.

**Adding a known authority:** add a curated profile to `AUTHORITY_REGISTRY` in
`source-nodes.ts` (matched by hostname suffix). Omit `accessMethod` to let
per-URL detection pick `api` for `api.*` subdomains vs `webpage` for the root.
Unknown hosts still classify via the lexicon + concept-graph fallback.
