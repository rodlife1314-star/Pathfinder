---
name: Pathfinder hypothesis-support reasoning
description: Why dataset→hypothesis "reason" links use concept-ID intersection with generic-anchor suppression, not text matching
---

# Pathfinder dataset → hypothesis reason links

When a recommended dataset claims `Supports Hypothesis #N`, that link must be derived
from **concept IDs**, never from substring matching of concept labels against the
hypothesis's free text.

**Why:** substring matching over-claims. In this housing domain almost every hypothesis
template and almost every dataset mentions "housing", so a homelessness dataset ended up
claiming support for *all* hypotheses. A code review failed the task on this exact
soundness issue.

**How to apply:**
- Hypotheses carry structured `requires: string[]` (concept IDs) via
  `generateHypothesisDetails()`; thread those into `recommendDatasets`, not just the
  rendered strings.
- A dataset's matched concept IDs are its catalogue `tags` that are active in the
  analysis (tags == concept IDs — see pathfinder-concept-graph note).
- Link dataset→hypothesis #N only if the dataset matches a **distinctive** required
  concept. The generic domain anchor "housing" (`GENERIC_CONCEPTS`) is excluded from
  being a sole basis; fall back to the full `requires` for housing-only hypotheses.
- De-duplicate the final `reason[]` (a `Set`) — keyword/evidence/hypothesis sources can
  collide.
- If new domains are added, extend `GENERIC_CONCEPTS` with that domain's ubiquitous
  anchor concept, or hypothesis links will over-claim again.
- `scripts/src/pathfinder-demo.ts` has a regression guard asserting the homelessness
  dataset's hypothesis support is selective (< total hypotheses), plus traceability
  (id, deduped reason, http(s) url) on every recommendation.
