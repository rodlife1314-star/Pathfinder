---
name: Pathfinder concept-ID coupling
description: Why dataset/source tags must equal reasoning concept IDs for recommendations to score.
---

`recommendDatasets` scores a dataset by looking up each of its `tags` in the active
concept map (`activeById.get(tag)` / `CONCEPT_BY_ID`). Tags that are not real
concept IDs are silently ignored — they contribute zero score and never cause an
error.

**Why:** A source can look correctly tagged (human-readable domains like
"interest rates") yet never surface in recommendations, because only concept IDs
defined in `lib/pathfinder/src/concepts.ts` are scored. The housing-focused concept
graph does not cover every domain (e.g. inflation/interest_rates have no concept),
so descriptive domains and scoring concepts are deliberately separate layers.

**How to apply:**
- Keep two layers separate: descriptive `evidenceDomains` (free text, for display)
  vs `tags` (must be concept IDs, for scoring). `inspectSource` does exactly this.
- When persisting operator-added sources, normalize `tags` to known concept IDs
  (filter via `CONCEPT_BY_ID.has(...)`) so malformed tags don't get stored.
- If a new source's domain isn't covered by the concept graph, the honest outcome
  is "won't surface in recommendations" — surface that as an inspection warning
  rather than faking a tag.
