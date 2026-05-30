---
name: api-server pre-existing typecheck errors
description: Three unrelated TS errors in api-server that are expected; don't chase them.
---

`pnpm --filter @workspace/api-server run typecheck` reports three errors that are
NOT caused by current work and predate it:
- `routes/aether/index.ts` — Drizzle insert overload mismatch on aether sources.
- `routes/aether/parser.ts` — `pdf-parse` has no `.default` export (ESM interop).
- `routes/specs.ts` — Drizzle insert overload mismatch on spec `extendedData`.

**Why:** When validating a new api-server route, a clean run is impossible; these
three always appear and can mask whether YOUR file compiled.

**How to apply:** Filter typecheck output to your own file
(`grep "yourfile.ts"`). If only these three remain, your change is clean.
`forge`, `aether`, `mockup-sandbox`, and the composite libs all typecheck cleanly.
