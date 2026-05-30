---
name: Splitting artifacts into separate apps / separate URLs
description: How to give two artifacts independent web addresses, and how to promote an artifact to root.
---

**Core constraint:** One Replit project = one published deployment = one domain.
All artifacts in a project ship together under that domain via path routing.
Custom domains all alias the same deployment. So "two fully independent products
at two separate URLs" = **two separate Replit projects**.

**Why:** A user asked to split AETHER and FORGE into separate apps with separate
URLs. There is no per-artifact deployment within one project.

**How to apply (the split that worked):**
1. The user must FORK/duplicate the project first (agent cannot create a second
   Repl). Fork before deleting anything, or the deleted app is lost from the fork too.
2. In each copy, trim to one app. To remove an artifact: just delete its
   `artifacts/<slug>/` directory — that auto-removes the artifact AND its managed
   workflow. Do NOT call `removeWorkflow` on an artifact-managed workflow; it errors
   `PROHIBITED_ACTION` (managed by an artifact).
3. To promote an artifact to root: set `previewPath`, the service `paths`, and
   `env.BASE_PATH` all to `/` in its `artifact.toml` (via
   `verifyAndReplaceArtifactToml`, temp-file flow). This FAILS with
   `DUPLICATE_PREVIEW_PATH` if another artifact still occupies `/` — delete the old
   root artifact FIRST, then promote.

**Frontend portability note:** A react-vite artifact reads its base from
`BASE_PATH` env (vite `base`), and API calls use absolute `/api` (independent of
the frontend base), so moving the base path needs no code changes — just the toml.
Watch only for hardcoded frontend `/<oldbase>/` links (API routes like
`/api/<name>/...` are fine and must stay).
