# AETHER — Suspension Layer Control Center

> **Project split (2026-05-30):** This project now hosts **AETHER only**, served at the root (`/`). **FORGE** was split into its own separate Replit project (a fork of this one) so the two ship as fully independent products at separate URLs. The shared backend (`@workspace/api-server`), database, and `lib/*` packages still live here because AETHER depends on them — the FORGE fork keeps its own copies. Backend routes that only FORGE used (engines, specs, signals, jemma) remain in the api-server but are unused by AETHER; they are harmless and left in place.

Surface identity: **SIXES**. Infrastructure doctrine: **FORGE**.

These are not the same thing. SIXES is the visible brand — calm, boutique, founder-led, precise. FORGE is the hidden support architecture underneath — engine doctrine, constitutional laws, object state machine, JEMMA validation, Hermes intelligence layer. The surface says very little. The architecture underneath is absolute.

Cinematic kitchen operations dashboard for a pub and pizza operation. Real-time engine monitoring, prep doctrine management, JEMMA validation, and normalized object system across all production engines.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite, Framer Motion, Tailwind CSS, shadcn/ui

## Where things live

- `lib/db/src/schema/enums.ts` — **single source of truth** for OBJECT_STATES, SERVICE_IMPACTS, FAILURE_CLASSES
- `lib/db/src/schema/specs.ts` — Spec table schema (imports enums)
- `lib/db/src/schema/prep.ts` — PrepItem table schema (imports enums, exports PREP_STATES alias)
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth for API types)
- `lib/api-client-react/src/generated/` — generated React Query hooks (never hand-edit)
- `lib/api-zod/src/generated/api.ts` — generated Zod schemas (never hand-edit)
- `artifacts/aether/src/App.tsx` — AETHER front-end (BRIEF / QUERY / INGEST / DIAG / CFG tabs, Pathfinder panel, Add Source flow)
- _(FORGE page components — Dashboard, CoreLaws, ObjectSystem, etc. — now live in the separate FORGE project, not here)_

## Architecture decisions

- **Enums centralized in `lib/db/src/schema/enums.ts`** — OBJECT_STATES, SERVICE_IMPACTS, and FAILURE_CLASSES are defined once and imported by both specs.ts and prep.ts. Both re-export them; index.ts exports enums.ts first. Do NOT redeclare these constants in any other schema file.
- **`mode: "single"` in Orval zod config** — do NOT change this. `lib/api-zod/src/index.ts` exports only from `./generated/api`.
- **DB steps are `string[]` not objects** — prep item WMM steps are plain strings.
- **`queryKey: []` causes cache collisions** — never override queryKey in hook options; always omit.
- **Object state machine is constitutional** — every FORGE object occupies exactly one of 8 states (RAW/ACTIVE/RESTING/READY/HOLDING/EXPIRED/FAILED/RECOVERING). Transitions governed by doctrine only.

## Product

- **CMD** — live dashboard with engine status, breach counts, signal totals, service mode control
- **SPECS** — dish spec library across all engines, with detailed JEMMA-validated spec cards
- **LAWS** — FORGE Constitutional Laws (7 laws) + Transformation Archetypes ontology + Universal Object Schema
- **OBJECT** — Phase 2 Object System: universal state architecture, 8-class failure taxonomy, live engine dependency topology, service impact posture
- **SIGNALS** — pass/reject signal feed across all engines
- **JEMMA** — deterministic validation audit log with time-law breach monitoring
- **CFG** — settings and configuration

## Engines in DB

| ID | Name | Slug | Purpose |
|----|------|------|---------|
| eng_burger | Burger Engine | burger | Burger assembly + QC |
| eng_dessert | Dessert Engine | dessert | Plated desserts |
| eng_fish | Fish Engine | fish | Fish dishes |
| eng_ice_cream | Ice Cream Engine | icecream | Ice cream service |
| eng_mains | Mains Engine | mains | Main course assembly |
| eng_pizza | Pizza Engine | pizza | Pizza production |
| eng_prep | Prep Engine | prep | All prep doctrine items |
| eng_sides | Sides Engine | sides | Sides production |
| eng_starters | Starters Engine | starters | Starter course |
| eng_sunday_roast | Sunday Roast Engine | sunday_roast | Sunday service |

## Prep Item Failure Class Assignments

| ID | Name | Failure Class | Entropy Class |
|----|------|---------------|---------------|
| PREP-001 | FORGE Pizza Dough | STRUCTURAL | Structural / Sensory |
| PREP-002 | Bone Reduction | THERMAL | Temporal / Thermal |
| PREP-003 | House Burger Sauce | DEGRADATION | Sensory / Commercial |
| PREP-004 | Chipotle Lime Mayo | DEGRADATION | Sensory / Commercial |
| PREP-005 | Kitchen Tartare Sauce | TEMPORAL | Temporal / Commercial |
| PREP-006 | Master Slaw Dressing | STRUCTURAL | Structural / Sensory |
| PREP-007 | Minted Pea Puree | THERMAL | Thermal / Sensory |
| PREP-032 | Sticky Toffee Sauce | STRUCTURAL | Structural / Sensory |

## User preferences

- Cinematic dark editorial visual style — Cormorant Garamond serif for headings, JetBrains Mono for data, DM Sans for body
- Black section headers on major pages (matching CoreLaws pattern)
- All new nav labels should be short (≤6 chars), MONO, uppercase
- Phase 2 = Object Stabilization (no live simulation — strictly ontology, state, and dependency integrity)

## Gotchas

- Always run codegen after editing `lib/api-spec/openapi.yaml`: `pnpm --filter @workspace/api-spec run codegen`
- Always run DB push after editing any schema file: `pnpm --filter @workspace/db run push`
- `scripts` package has a pre-existing typecheck error (missing @workspace/db dep) — expected, does not affect forge or api-server
- Shared enums MUST live in `lib/db/src/schema/enums.ts` — never re-declare in specs.ts or prep.ts
- Prep item `downstreamSystems` strings must match exactly one of the keys in `ENGINE_NAME_TO_SLUG` in ObjectSystem.tsx for topology to render correctly

## Gemini Bible Synthesis

Source: `Gemini_Bible-main` — proprietary kitchen recipe bible (Google AI Studio app).

Recipe intelligence synthesised into FORGE spec structure via `scripts/src/seed-gemini-bible.ts` (34 specs, version 0.5, `approvedBy: "Gemini Bible Synthesis"`). Doctrine augmentation required to promote to v1.0.

**Engine concept map:**
| Gemini Engine | Station | → FORGE Engine |
|--------------|---------|----------------|
| Aether | Pastry | dessert |
| Helios | Fish | fish |
| Helios | Hot Line / Grill / Oven / Fry | mains |
| Helios | Pizza / Pasta | pizza / mains |
| Luna | Cold | starters |
| Luna | Prep | prep |
| Supply | Cold | sides |

**Zero Drift → FORGE doctrine mapping:**
- `driftNotes` → `extendedData.controlLaw`
- `Zero Drift: ...` extractions → `extendedData.binaryPassSignals`
- `plating` → `extendedData.serviceStandard`
- `classicNote` → `extendedData.classicReference`
- `price/cost` → `extendedData.yieldData.{price, cost, gpPercent}`

**Bookshelves (reference library in Gemini Bible):** Larousse Gastronomique, Ginger Pig Meat Book, Leiths Cookery Bible, Escoffier, Dessert Person, Sugar I Love You, Tom Kerridge, + 11 others. These are the classical lineage sources behind every `classicNote` field.

## Phase Status

- **Phase 1** ✅ — Core Laws page, 7 constitutional laws, 8 transformation archetypes, 11-node object schema
- **Phase 2** ✅ — Normalized object system, 8-state universal architecture, 8-class failure taxonomy, engine dependency topology, service impact posture. 10 engines seeded, all prep items classified.
- **Phase 2.5** ✅ — Gemini Bible synthesis: 34 specs seeded across starters (12), fish (5), mains (13), sides (4). Previously empty engines now populated.
- **Phase 3** — Planned: live simulation, telemetry, real-time state transitions.
  - **Inference engine: TensorRT-Edge-LLM** (`TensorRT-Edge-LLM-main` / Rodz Edge) — NVIDIA's C++ LLM inference runtime for edge hardware (Jetson Orin, RTX, Blackwell). Enables on-premises, zero-latency JEMMA AI: natural language spec queries, live state inference, predictive failure detection. Converts HuggingFace checkpoints → ONNX → TensorRT engines. Runs entirely on edge device — no cloud dependency in service.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
