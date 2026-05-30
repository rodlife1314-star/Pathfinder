---
name: Server-side URL fetch SSRF guard
description: Required hardening whenever a route fetches an operator/user-supplied URL.
---

Any API route that fetches a URL the client supplies is an SSRF vector. A naive
`fetch(url, { redirect: "follow" })` lets a caller probe internal network
resources and the cloud metadata endpoint (169.254.169.254).

**Why:** This app's Pathfinder "Inspect Source" feature fetches arbitrary operator
URLs server-side. An architect review flagged the first cut as a serious SSRF +
unbounded-memory risk.

**How to apply (the pattern that shipped in `routes/pathfinder.ts`):**
- DNS-resolve the hostname (`dns.lookup(host, { all: true })`) and reject if ANY
  resolved address is private/loopback/link-local/CGNAT/multicast/metadata. Also
  handle IP literals and IPv4-mapped IPv6 (`::ffff:`).
- Follow redirects MANUALLY (`redirect: "manual"`, cap hops): re-validate the host
  of every hop. `redirect: "follow"` bypasses revalidation and defeats the guard.
- Cap the body read by streaming via `resp.body.getReader()` and stopping at a byte
  limit — do NOT `await resp.arrayBuffer()` then truncate (that reads it all first).
- Keep it resilient: on any block/failure, fall back to a registry/default and
  attach a warning rather than 500-ing, so the operator UX still works offline.

**Note:** Operator routes in this codebase have NO server-side authz (pipeline,
hermes, aether all use open `req.body`); the "operator gate" is a UX/flow gate.
Don't add authz to a single new route in isolation — it'd be inconsistent.
