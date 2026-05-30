---
name: AETHER URL ingestion
description: How AETHER's URL/link ingestion must detect structured formats, and which public data portals block server-side fetches.
---

# AETHER URL ingestion behavior

## Structured-format dispatch is required for URL ingestion
When ingesting a dataset via a pasted link, the fetched body must be routed to the
right parser by **URL path extension first, then content-type** — not treated as
generic text.

**Why:** raw hosts (e.g. `raw.githubusercontent.com`) serve `.csv` with
`content-type: text/plain`. If the URL path only branches on content-type or
defaults to text, a CSV link is stored as a single raw-text blob and produces
**zero STAT units** (no numeric/column statistics), silently degrading the
"verified data pipeline" the file-upload path delivers.

**How to apply:** in `parseWebUrl` (parser.ts), fetch bytes via `arrayBuffer()`
(so binary XLSX survives), keep the Cloudflare/bot-challenge guard running first,
then dispatch: `.tsv`/`tab-separated` → `parseCsv(buf, "\t")`; `.csv`/csv → `parseCsv`;
`.json`/json (not html) → `parseJson`; `.xlsx`/`.xls`/spreadsheetml/ms-excel →
`parseXlsx`; otherwise fall back to HTML/text. `parseCsv` takes an optional
delimiter arg (default ",") — pass `"\t"` for TSV or comma parsing mangles it.

## Cloudflare-protected portals can't be ingested by URL
`data.london.gov.uk` (London Datastore) returns **HTTP 403 to all server-side
fetches** — homepage, dataset pages, download endpoints, and the airdrive/S3 host.
There is no JSON API path that bypasses it.

**Why:** Cloudflare bot protection blocks our server even with full browser headers.
A real browser session passes, so the user must download the file and use the
**FILE upload** path, which runs the same parsers and yields the full evidence chain.

**How to apply:** for such portals, the "known data source" chip is a launch
pointer only — UI copy should steer users to download + file-upload, not paste a
link. `parseWebUrl` already throws a clear "protected by a bot challenge … upload
directly instead" error on 403/challenge; preserve it.
