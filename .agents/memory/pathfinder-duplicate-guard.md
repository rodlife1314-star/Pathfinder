---
name: Pathfinder duplicate-source guard
description: How and why duplicate source-nodes are prevented; race-safety requirement.
---

# Pathfinder duplicate-source guard

Doctrine: a source-node represents an **authority**; datasets/datalists beneath it are
assets, not separate nodes. The catalogue must never hold two nodes for the same
authority or the same URL.

## The rule
Prevention lives at **two layers**, both required:
- Fast in-memory pre-check (`findDuplicate`) in the POST route for a friendly 409 with
  a doctrine-worded message + the existing row.
- **DB unique indexes are the real guarantee** (race-safe backstop): partial unique
  index on `lower(trim(authority))` excluding `unknown`/empty, and a unique index on
  `lower(rtrim(source_url,'/'))`. The insert is wrapped in try/catch; a Postgres unique
  violation (SQLSTATE `23505`, also check `err.cause.code`) is re-queried and mapped to 409.

**Why:** code review rejected an in-memory-only check as not race-safe (TOCTOU). The
"single operator so concurrency can't happen" assumption was explicitly **rejected** —
the DB must be the final arbiter. Verified with a concurrency test: N identical
concurrent POSTs ⇒ exactly 1×201 + (N-1)×409.

**How to apply:** any "one node per X" constraint in this codebase should be enforced
with a DB unique (expression/partial) index via drizzle `uniqueIndex().on(sql\`...\`).where(sql\`...\`)`,
then `pnpm --filter @workspace/db run push`. Keep the normalization in app code
(lowercase, trim, strip trailing slash) **identical** to the index expression, or the
two layers disagree.

## Access-method fidelity (related feature)
`detectDownloadMethod()` in `lib/pathfinder/src/source-nodes.ts` overrides an authority's
registered `accessMethod` for per-URL downloads, ordered
`detectDownloadMethod(input) ?? profile?.accessMethod ?? detectAccessMethod(...)`. It must
NOT fire on bare `application/json` (those are genuine APIs). `"file"` is a valid
access method and must stay in sync across: lib `ACCESS_METHODS`, db `PATHFINDER_ACCESS_METHODS`,
the OpenAPI enums, and the AETHER `App.tsx` local `AccessMethod` union.
