---
name: Pathfinder source tags are a snapshot
description: Why changing the concept graph requires re-approving already-catalogued Pathfinder sources.
---

When an operator approves a Pathfinder source, the route computes its concept
`tags` (registry `conceptTags` ∪ domain-mapped concepts ∪ live-classified
concepts) and **persists that array to the DB row**. Recommendation scoring then
reads the stored `tags`.

**Rule:** the stored `tags` are a point-in-time snapshot. Editing the concept
graph (`concepts.ts`), `DOMAIN_TO_CONCEPT`, or an authority's registry
`conceptTags` does **not** retroactively update rows that were already approved.

**Why:** there is no update/PATCH endpoint and no re-classification job — the
only write paths are inspect→approve (insert) and delete.

**How to apply:** after any graph/registry change that should affect existing
catalogued sources, refresh them via the operator flow: DELETE the rows, then
re-inspect + re-approve so the new tags are recomputed and persisted. Field
tests that assert on tag-driven scoring must reset the catalogue first (see
`pathfinder-fieldtest4.ts`) or they validate stale snapshots.

**Graph wiring checklist** when promoting a new first-class concept: add it to
`CONCEPTS` (valid `kind`/aliases/related/evidence), add topic ids to
`TOPIC_ORDER`, map any detected domain to it in `DOMAIN_TO_CONCEPT`, give
relevant `AUTHORITY_REGISTRY` profiles the concept id in `conceptTags`, and add
`HYPOTHESIS_RULES` so challenges produce real reasoning instead of fallbacks.
Restart the api-server (esbuild re-bundles the lib source) before testing.
