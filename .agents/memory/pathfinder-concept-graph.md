---
name: Pathfinder concept graph
description: How lib/pathfinder's reasoning loop is wired and the silent-failure coupling to watch when extending it.
---

# Pathfinder (lib/pathfinder)

Pure-TypeScript, deterministic, read-only reasoning agent — **no LLM, embeddings,
vectors, or external AI**. Composite workspace lib. End-to-end test lives in
`scripts/src/pathfinder-demo.ts` (run `pnpm --filter @workspace/scripts run pathfinder`),
not a vitest suite (the repo has no test runner).

## How the loop works
A single `analyzeChallenge` pass activates concepts from a hand-authored concept
graph (`concepts.ts`): direct activation by alias match (multiword aliases =
substring on space-padded normalized text; single-word = token-set membership),
then one-hop expansion via each concept's `related[]`. Everything downstream
(keywords, hypotheses, evidence, recommendations) is derived from that activation
set, so the four core functions stay consistent and can each take a precomputed
analysis or a raw string.

- **topics** (kind: "topic") surface as keywords; **dimensions** are analytical
  axes (demand/supply/affordability/growth/…) used only for hypotheses, evidence,
  and scoring — never listed as keywords.
- Hypotheses are rule-based: a rule fires when **all** its `requires[]` concept IDs
  are active. Capped at 5, fallback ensures ≥2.

## Silent-failure coupling to watch
**Why:** dataset scoring in `recommend.ts` matches `DatasetSource.tags` against
**concept IDs** (e.g. `temporary_accommodation`), not labels or free text. A tag
that is not an exact concept ID contributes **zero** to the score with no error.

**How to apply:** when adding catalogue entries, every `tags` entry must be an
existing concept `id` from `concepts.ts`. Evidence matching is separate: a
dataset's `evidenceProvided` strings must exactly match (case-insensitive) the
`evidence` strings declared on concepts to earn the evidence weight. Keep these
two string vocabularies in lockstep or recommendations quietly under-score.
