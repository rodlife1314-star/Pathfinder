import { createHash } from "node:crypto";
import { randomUUID } from "node:crypto";
import type { RetrievableUnit } from "@workspace/db";

export type ParseResult = {
  extractedText: string;
  tables: Record<string, unknown>[];
  metadata: Record<string, unknown>;
  retrievableUnits: RetrievableUnit[];
};

// ─── helpers ─────────────────────────────────────────────────────────────────

export function sha256(buf: Buffer | string): string {
  return createHash("sha256")
    .update(buf)
    .digest("hex");
}

function unit(type: RetrievableUnit["type"], content: string, meta?: Record<string, unknown>): RetrievableUnit {
  return { id: randomUUID(), type, content, metadata: meta };
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// ─── dataset statistics ──────────────────────────────────────────────────────

type ColumnStat = {
  column: string;
  uniqueCount: number;
  nonEmptyCount: number;
  emptyCount: number;
  topValues: { value: string; count: number }[];
};

const TOP_VALUES_LIMIT = 20;

function computeColumnStats(rows: Record<string, unknown>[], headers: string[]): ColumnStat[] {
  return headers.map(header => {
    const freq = new Map<string, number>();
    let nonEmptyCount = 0;
    let emptyCount = 0;
    for (const row of rows) {
      const raw = row[header];
      const val = raw == null ? "" : String(raw).trim();
      if (val === "") { emptyCount++; continue; }
      nonEmptyCount++;
      freq.set(val, (freq.get(val) ?? 0) + 1);
    }
    const topValues = [...freq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, TOP_VALUES_LIMIT)
      .map(([value, count]) => ({ value, count }));
    return { column: header, uniqueCount: freq.size, nonEmptyCount, emptyCount, topValues };
  });
}

// ─── temporal statistics (trends + seasonality) ─────────────────────────────

type DateFormat = "iso" | "dmy" | "mdy";
type ParsedDate = { year: number; month: number; day: number };

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function seasonOf(month: number): string {
  if (month === 12 || month <= 2) return "Winter (Dec–Feb)";
  if (month <= 5) return "Spring (Mar–May)";
  if (month <= 8) return "Summer (Jun–Aug)";
  return "Autumn (Sep–Nov)";
}
const SEASON_ORDER = [
  "Winter (Dec–Feb)", "Spring (Mar–May)",
  "Summer (Jun–Aug)", "Autumn (Sep–Nov)",
];

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= daysInMonth[month - 1];
}

function parseDateWith(v: string, fmt: DateFormat): ParsedDate | null {
  if (fmt === "iso") {
    const m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (!m) return null;
    const year = +m[1], month = +m[2], day = +m[3];
    if (!isValidCalendarDate(year, month, day)) return null;
    return { year, month, day };
  }
  const m = v.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (!m) return null;
  const year = +m[3];
  const month = fmt === "dmy" ? +m[2] : +m[1];
  const day = fmt === "dmy" ? +m[1] : +m[2];
  if (!isValidCalendarDate(year, month, day)) return null;
  return { year, month, day };
}

// Decide which date format a sample of values uses. UK (dmy) is the default
// when slash/dash dates are ambiguous, unless a second component > 12 forces mdy.
function detectDateFormat(values: string[]): DateFormat | null {
  let iso = 0, slash = 0, total = 0;
  let sawFirstGt12 = false, sawSecondGt12 = false;
  for (const v of values) {
    if (/^(\d{4})-(\d{1,2})-(\d{1,2})/.test(v)) { iso++; total++; continue; }
    const sm = v.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
    if (sm) {
      slash++; total++;
      if (+sm[1] > 12) sawFirstGt12 = true;
      if (+sm[2] > 12) sawSecondGt12 = true;
    }
  }
  if (total === 0) return null;
  if (iso >= slash) return "iso";
  if (sawSecondGt12 && !sawFirstGt12) return "mdy";
  return "dmy";
}

function detectDateColumns(
  rows: Record<string, unknown>[],
  headers: string[],
): { column: string; fmt: DateFormat }[] {
  const out: { column: string; fmt: DateFormat }[] = [];
  for (const header of headers) {
    const sample: string[] = [];
    for (const row of rows) {
      const val = row[header] == null ? "" : String(row[header]).trim();
      if (val) sample.push(val);
      if (sample.length >= 200) break;
    }
    if (sample.length < 5) continue;
    const fmt = detectDateFormat(sample);
    if (!fmt) continue;
    let ok = 0;
    for (const v of sample) if (parseDateWith(v, fmt)) ok++;
    if (ok / sample.length >= 0.8) out.push({ column: header, fmt });
  }
  return out;
}

// Emit temporal trend + seasonality stat units for any detected date columns,
// computed over the FULL row set.
function buildTemporalStatUnits(
  rows: Record<string, unknown>[],
  dateCols: { column: string; fmt: DateFormat }[],
  opts?: { sheet?: string; label?: string },
): RetrievableUnit[] {
  if (dateCols.length === 0) return [];
  const sheetMeta = opts?.sheet ? { sheet: opts.sheet } : {};
  const prefix = opts?.label ? `${opts.label} ` : "";
  const units: RetrievableUnit[] = [];

  for (const { column, fmt } of dateCols) {
    const yearMonthFreq = new Map<string, number>();
    const monthOfYearFreq = new Map<number, number>();
    const yearFreq = new Map<number, number>();
    const seasonFreq = new Map<string, number>();
    let parsed = 0;

    for (const row of rows) {
      const val = row[column] == null ? "" : String(row[column]).trim();
      if (!val) continue;
      const d = parseDateWith(val, fmt);
      if (!d) continue;
      parsed++;
      const ym = `${d.year}-${String(d.month).padStart(2, "0")}`;
      yearMonthFreq.set(ym, (yearMonthFreq.get(ym) ?? 0) + 1);
      monthOfYearFreq.set(d.month, (monthOfYearFreq.get(d.month) ?? 0) + 1);
      yearFreq.set(d.year, (yearFreq.get(d.year) ?? 0) + 1);
      const s = seasonOf(d.month);
      seasonFreq.set(s, (seasonFreq.get(s) ?? 0) + 1);
    }
    if (parsed === 0) continue;

    const yearSorted = [...yearFreq.entries()].sort((a, b) => a[0] - b[0]);
    const ymSorted = [...yearMonthFreq.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(0, 120);

    const trendContent = [
      `${prefix}TEMPORAL TREND — "${column}" (computed over ALL ${rows.length} rows, ${parsed} parsed as dates)`,
      `Records per year:`,
      ...yearSorted.map(([y, c]) => `  ${y}: ${c}`),
      ``,
      `Records per month (chronological${yearMonthFreq.size > ymSorted.length ? `, first ${ymSorted.length} of ${yearMonthFreq.size}` : ""}):`,
      ...ymSorted.map(([ym, c]) => `  ${ym}: ${c}`),
    ].join("\n");
    units.push(unit("stat", trendContent, {
      ...sheetMeta,
      statKind: "temporal-trend",
      column,
      dateFormat: fmt,
      parsedCount: parsed,
    }));

    const moSorted = [...monthOfYearFreq.entries()].sort((a, b) => a[0] - b[0]);
    const seasonSorted = SEASON_ORDER
      .filter(s => seasonFreq.has(s))
      .map(s => [s, seasonFreq.get(s)!] as [string, number]);
    const peakMonth = [...monthOfYearFreq.entries()].sort((a, b) => b[1] - a[1])[0];
    const peakSeason = [...seasonFreq.entries()].sort((a, b) => b[1] - a[1])[0];

    const seasonContent = [
      `${prefix}SEASONALITY — "${column}" (computed over ALL ${rows.length} rows, ${parsed} parsed as dates)`,
      `Records by month-of-year (aggregated across all years):`,
      ...moSorted.map(([m, c]) => `  ${MONTH_NAMES[m - 1]}: ${c}`),
      ``,
      `Records by season:`,
      ...seasonSorted.map(([s, c]) => `  ${s}: ${c}`),
      ``,
      peakMonth ? `Peak month: ${MONTH_NAMES[peakMonth[0] - 1]} (${peakMonth[1]})` : "",
      peakSeason ? `Peak season: ${peakSeason[0]} (${peakSeason[1]})` : "",
    ].filter(l => l !== "").join("\n");
    units.push(unit("stat", seasonContent, {
      ...sheetMeta,
      statKind: "temporal-seasonality",
      column,
      dateFormat: fmt,
      parsedCount: parsed,
    }));
  }

  return units;
}

// ─── numeric statistics ──────────────────────────────────────────────────────

// Parse a numeric value, tolerating currency symbols, thousands separators,
// surrounding whitespace, and a trailing percent sign.
function parseNumber(raw: string): number | null {
  const s = raw.trim().replace(/[£$€,\s]/g, "").replace(/%$/, "");
  if (!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

// A column is numeric if ≥80% of its non-empty values parse as numbers.
// Detected date columns are excluded so date strings are never treated as numeric.
function detectNumericColumns(
  rows: Record<string, unknown>[],
  headers: string[],
  exclude: Set<string>,
): string[] {
  const out: string[] = [];
  for (const header of headers) {
    if (exclude.has(header)) continue;
    let nonEmpty = 0, numeric = 0;
    for (const row of rows) {
      const v = row[header] == null ? "" : String(row[header]).trim();
      if (!v) continue;
      nonEmpty++;
      if (parseNumber(v) != null) numeric++;
    }
    if (nonEmpty >= 1 && numeric / nonEmpty >= 0.8) out.push(header);
  }
  return out;
}

function fmtNum(x: number): string {
  if (Number.isInteger(x)) return String(x);
  return String(Math.round(x * 1e4) / 1e4);
}

// Emit one numeric-statistic stat unit per numeric column (min/max/mean/median/
// stddev/sum/unique/null), computed over the FULL row set.
function buildNumericStatUnits(
  rows: Record<string, unknown>[],
  numericCols: string[],
  opts?: { sheet?: string; label?: string },
): RetrievableUnit[] {
  const sheetMeta = opts?.sheet ? { sheet: opts.sheet } : {};
  const prefix = opts?.label ? `${opts.label} ` : "";
  const units: RetrievableUnit[] = [];
  for (const column of numericCols) {
    const vals: number[] = [];
    let nullCount = 0;
    for (const row of rows) {
      const v = row[column] == null ? "" : String(row[column]).trim();
      if (!v) { nullCount++; continue; }
      const n = parseNumber(v);
      if (n != null) vals.push(n);
    }
    if (vals.length === 0) continue;
    vals.sort((a, b) => a - b);
    const n = vals.length;
    const sum = vals.reduce((a, b) => a + b, 0);
    const mean = sum / n;
    const min = vals[0];
    const max = vals[n - 1];
    const median = n % 2 ? vals[(n - 1) / 2] : (vals[n / 2 - 1] + vals[n / 2]) / 2;
    const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / n;
    const stddev = Math.sqrt(variance);
    const uniqueCount = new Set(vals).size;

    const content = [
      `${prefix}NUMERIC STATISTIC — "${column}" (computed over ALL ${rows.length} rows, ${n} numeric value(s))`,
      `Min: ${fmtNum(min)}`,
      `Max: ${fmtNum(max)}`,
      `Mean: ${fmtNum(mean)}`,
      `Median: ${fmtNum(median)}`,
      `Std Dev (population): ${fmtNum(stddev)}`,
      `Sum: ${fmtNum(sum)}`,
      `Unique values: ${uniqueCount}`,
      `Null/empty: ${nullCount}`,
    ].join("\n");
    units.push(unit("stat", content, {
      ...sheetMeta,
      statKind: "numeric-statistic",
      column,
      min, max, mean, median, stddev, sum,
      count: n, uniqueCount, nullCount,
    }));
  }
  return units;
}

// ─── date range statistics ───────────────────────────────────────────────────

type FullDate = ParsedDate;
function dateKey(d: FullDate): number { return d.year * 10000 + d.month * 100 + d.day; }
function fmtDate(d: FullDate): string {
  return `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;
}
function daysBetween(a: FullDate, b: FullDate): number {
  return Math.round(
    (Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / 86400000,
  );
}

// Emit one date-range stat unit per date column (earliest/latest/range), and
// return the dataset-wide earliest/latest across all date columns.
function buildDateRangeStatUnits(
  rows: Record<string, unknown>[],
  dateCols: { column: string; fmt: DateFormat }[],
  opts?: { sheet?: string; label?: string },
): { units: RetrievableUnit[]; gEarliest: FullDate | null; gLatest: FullDate | null } {
  const sheetMeta = opts?.sheet ? { sheet: opts.sheet } : {};
  const prefix = opts?.label ? `${opts.label} ` : "";
  const units: RetrievableUnit[] = [];
  let gEarliest: FullDate | null = null, gLatest: FullDate | null = null;

  for (const { column, fmt } of dateCols) {
    let earliest: FullDate | null = null, latest: FullDate | null = null, parsed = 0;
    for (const row of rows) {
      const v = row[column] == null ? "" : String(row[column]).trim();
      if (!v) continue;
      const d = parseDateWith(v, fmt);
      if (!d) continue;
      parsed++;
      if (!earliest || dateKey(d) < dateKey(earliest)) earliest = d;
      if (!latest || dateKey(d) > dateKey(latest)) latest = d;
    }
    if (!earliest || !latest) continue;
    if (!gEarliest || dateKey(earliest) < dateKey(gEarliest)) gEarliest = earliest;
    if (!gLatest || dateKey(latest) > dateKey(gLatest)) gLatest = latest;
    const days = daysBetween(earliest, latest);

    const content = [
      `${prefix}DATE RANGE — "${column}" (computed over ALL ${rows.length} rows, ${parsed} parsed as dates)`,
      `Earliest: ${fmtDate(earliest)}`,
      `Latest: ${fmtDate(latest)}`,
      `Range: ${days} day(s)${days >= 365 ? ` (≈ ${(days / 365.25).toFixed(1)} years)` : ""}`,
    ].join("\n");
    units.push(unit("stat", content, {
      ...sheetMeta,
      statKind: "date-range",
      column,
      dateFormat: fmt,
      earliest: fmtDate(earliest),
      latest: fmtDate(latest),
      rangeDays: days,
      parsedCount: parsed,
    }));
  }
  return { units, gEarliest, gLatest };
}

// Build dataset-level statistic units computed over the FULL row set (not the sample).
// Emits a dataset-summary unit, one column-statistic unit per column, one
// numeric-statistic unit per numeric column, date-range + temporal units per date column.
function buildStatUnits(
  rows: Record<string, unknown>[],
  headers: string[],
  opts?: { sheet?: string; label?: string },
): RetrievableUnit[] {
  if (rows.length === 0 || headers.length === 0) return [];
  const stats = computeColumnStats(rows, headers);
  const dateCols = detectDateColumns(rows, headers);
  const dateColSet = new Set(dateCols.map(d => d.column));
  const numericCols = detectNumericColumns(rows, headers, dateColSet);
  const numericColSet = new Set(numericCols);
  const sheetMeta = opts?.sheet ? { sheet: opts.sheet } : {};
  const prefix = opts?.label ? `${opts.label} ` : "";
  const units: RetrievableUnit[] = [];

  const dateRange = buildDateRangeStatUnits(rows, dateCols, opts);
  const datasetRangeLine = dateRange.gEarliest && dateRange.gLatest
    ? `Dataset date range: ${fmtDate(dateRange.gEarliest)} → ${fmtDate(dateRange.gLatest)} (${daysBetween(dateRange.gEarliest, dateRange.gLatest)} days)`
    : `Dataset date range: none (no date columns detected)`;

  const colType = (h: string) =>
    dateColSet.has(h) ? "date" : numericColSet.has(h) ? "numeric" : "categorical";

  const summaryContent = [
    `${prefix}DATASET STATISTICS (computed over ALL ${rows.length} rows — authoritative for aggregate questions):`,
    `Total rows: ${rows.length}`,
    `Total columns: ${headers.length}`,
    `Columns: ${headers.join(", ")}`,
    `Numeric columns: ${numericCols.length ? numericCols.join(", ") : "none"}`,
    `Date columns: ${dateCols.length ? dateCols.map(d => d.column).join(", ") : "none"}`,
    datasetRangeLine,
    ``,
    `Per-column unique value counts:`,
    ...stats.map(s => `- ${s.column} [${colType(s.column)}]: ${s.uniqueCount} unique value(s) (${s.nonEmptyCount} non-empty, ${s.emptyCount} empty)`),
  ].join("\n");

  units.push(unit("stat", summaryContent, {
    ...sheetMeta,
    statKind: "dataset-summary",
    rowCount: rows.length,
    columnCount: headers.length,
    headers,
    numericColumns: numericCols,
    dateColumns: dateCols.map(d => d.column),
    datasetDateRange: dateRange.gEarliest && dateRange.gLatest
      ? {
          earliest: fmtDate(dateRange.gEarliest),
          latest: fmtDate(dateRange.gLatest),
          rangeDays: daysBetween(dateRange.gEarliest, dateRange.gLatest),
        }
      : null,
  }));

  for (const s of stats) {
    const dist = s.topValues.map(v => `  ${v.value}: ${v.count}`).join("\n");
    const note = s.uniqueCount > s.topValues.length
      ? `\n(showing top ${s.topValues.length} of ${s.uniqueCount} unique values by frequency)`
      : "";
    const content = [
      `${prefix}COLUMN STATISTIC — "${s.column}" (computed over ALL ${rows.length} rows)`,
      `Unique values: ${s.uniqueCount}`,
      `Non-empty: ${s.nonEmptyCount}, Empty: ${s.emptyCount}`,
      `Value distribution:`,
      dist,
      note,
    ].filter(line => line !== "").join("\n");
    units.push(unit("stat", content, {
      ...sheetMeta,
      statKind: "column-statistic",
      column: s.column,
      uniqueCount: s.uniqueCount,
      nonEmptyCount: s.nonEmptyCount,
      emptyCount: s.emptyCount,
    }));
  }

  units.push(...buildNumericStatUnits(rows, numericCols, opts));
  units.push(...dateRange.units);
  units.push(...buildTemporalStatUnits(rows, dateCols, opts));

  return units;
}

// ─── parsers ─────────────────────────────────────────────────────────────────

export async function parseTxt(buf: Buffer): Promise<ParseResult> {
  const text = buf.toString("utf-8");
  const paragraphs = text.split(/\n{2,}/).filter(p => p.trim());
  return {
    extractedText: text,
    tables: [],
    metadata: { charCount: text.length, paragraphCount: paragraphs.length },
    retrievableUnits: paragraphs.slice(0, 100).map(p => unit("text", p.trim())),
  };
}

export async function parseMd(buf: Buffer): Promise<ParseResult> {
  const text = buf.toString("utf-8");
  // split on headings / paragraphs
  const sections = text.split(/(?=^#{1,3} )/m).filter(s => s.trim());
  return {
    extractedText: text,
    tables: [],
    metadata: { charCount: text.length, sectionCount: sections.length },
    retrievableUnits: sections.slice(0, 100).map(s => unit("text", s.trim())),
  };
}

export async function parseJson(buf: Buffer): Promise<ParseResult> {
  let obj: unknown;
  try {
    obj = JSON.parse(buf.toString("utf-8"));
  } catch {
    throw new Error("Invalid JSON");
  }
  const keys = typeof obj === "object" && obj !== null ? Object.keys(obj as object) : [];
  const pretty = JSON.stringify(obj, null, 2);
  const units: RetrievableUnit[] = [
    unit("key", `Top-level keys: ${keys.join(", ")}`, { keyCount: keys.length }),
    unit("text", pretty.slice(0, 4000), { truncated: pretty.length > 4000 }),
  ];
  if (Array.isArray(obj)) {
    units.push(unit("text", `Array of ${obj.length} items. First item: ${JSON.stringify(obj[0]).slice(0, 500)}`));
  }
  return {
    extractedText: pretty,
    tables: [],
    metadata: { keyCount: keys.length, isArray: Array.isArray(obj), type: typeof obj },
    retrievableUnits: units,
  };
}

export async function parseCsv(buf: Buffer, delimiter = ","): Promise<ParseResult> {
  const { parse } = await import("csv-parse/sync");
  const rows = parse(buf, { columns: true, skip_empty_lines: true, relax_quotes: true, delimiter }) as Record<string, string>[];
  if (rows.length === 0) return { extractedText: buf.toString(), tables: [], metadata: {}, retrievableUnits: [] };
  const headers = Object.keys(rows[0]);
  const sample = rows.slice(0, 5);
  const tableObj = { headers, rowCount: rows.length, sample };
  const units: RetrievableUnit[] = [
    ...buildStatUnits(rows, headers),
    unit("table", `CSV: ${rows.length} rows × ${headers.length} columns. Headers: ${headers.join(", ")}`, { headers, rowCount: rows.length }),
    ...sample.map(row => unit("text", JSON.stringify(row))),
  ];
  return {
    extractedText: rows.map(r => Object.values(r).join("\t")).join("\n"),
    tables: [tableObj],
    metadata: { rowCount: rows.length, columnCount: headers.length, headers },
    retrievableUnits: units,
  };
}

export async function parseXlsx(buf: Buffer): Promise<ParseResult> {
  const XLSX = await import("xlsx");
  const wb = XLSX.read(buf, { type: "buffer" });
  const tables: Record<string, unknown>[] = [];
  const units: RetrievableUnit[] = [];
  let allText = "";

  for (const sheetName of wb.SheetNames) {
    const ws = wb.Sheets[sheetName];
    const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
    const csv = XLSX.utils.sheet_to_csv(ws);
    const headers = json.length > 0 ? Object.keys(json[0]) : [];
    const tableObj = { sheet: sheetName, headers, rowCount: json.length, sample: json.slice(0, 5) };
    tables.push(tableObj);
    allText += `\n=== Sheet: ${sheetName} ===\n${csv}`;
    units.push(unit("sheet", `Sheet "${sheetName}": ${json.length} rows × ${headers.length} columns. Headers: ${headers.join(", ")}`, { sheet: sheetName, rowCount: json.length, headers }));
    units.push(...buildStatUnits(json, headers, { sheet: sheetName, label: `Sheet "${sheetName}"` }));
    json.slice(0, 10).forEach(row => units.push(unit("text", JSON.stringify(row), { sheet: sheetName })));
  }

  return {
    extractedText: allText.trim(),
    tables,
    metadata: { sheetCount: wb.SheetNames.length, sheets: wb.SheetNames },
    retrievableUnits: units,
  };
}

export async function parsePdf(buf: Buffer): Promise<ParseResult> {
  const pdfParse = (await import("pdf-parse")).default;
  const data = await pdfParse(buf);
  const pages = data.text.split(/\f/).filter((p: string) => p.trim());
  const units: RetrievableUnit[] = pages.slice(0, 200).map((p: string, i: number) =>
    unit("page", p.trim(), { page: i + 1 })
  );
  return {
    extractedText: data.text,
    tables: [],
    metadata: { pageCount: data.numpages, info: data.info, version: data.version },
    retrievableUnits: units,
  };
}

export async function parseZip(buf: Buffer): Promise<ParseResult> {
  const AdmZip = (await import("adm-zip")).default;
  const zip = new AdmZip(buf);
  const entries = zip.getEntries();
  const units: RetrievableUnit[] = [];
  const allTexts: string[] = [];
  const tables: Record<string, unknown>[] = [];
  const UNSAFE = /\.(exe|sh|bat|cmd|ps1|dll|so|dylib|bin|com)$/i;
  const fileList: string[] = [];

  for (const entry of entries) {
    if (entry.isDirectory) continue;
    const name = entry.entryName;
    fileList.push(name);
    if (UNSAFE.test(name)) continue;

    const fileBuf = entry.getData();
    const ext = name.split(".").pop()?.toLowerCase() ?? "";

    try {
      let result: ParseResult | null = null;
      if (ext === "txt") result = await parseTxt(fileBuf);
      else if (ext === "md") result = await parseMd(fileBuf);
      else if (ext === "json") result = await parseJson(fileBuf);
      else if (ext === "csv") result = await parseCsv(fileBuf);
      else if (ext === "pdf") result = await parsePdf(fileBuf);
      else if (ext === "xlsx" || ext === "xls") result = await parseXlsx(fileBuf);

      if (result) {
        allTexts.push(`=== ${name} ===\n${result.extractedText.slice(0, 5000)}`);
        tables.push(...result.tables);
        result.retrievableUnits.forEach(u =>
          units.push({ ...u, metadata: { ...u.metadata, zipEntry: name } })
        );
      } else {
        units.push(unit("file", `[binary/unsupported] ${name}`, { zipEntry: name, size: fileBuf.length }));
      }
    } catch {
      units.push(unit("file", `[parse error] ${name}`, { zipEntry: name }));
    }
  }

  return {
    extractedText: allTexts.join("\n\n"),
    tables,
    metadata: { entryCount: entries.length, files: fileList },
    retrievableUnits: [
      unit("file", `ZIP contains ${entries.length} entries: ${fileList.slice(0, 20).join(", ")}`, { files: fileList }),
      ...units,
    ],
  };
}

export async function parseGithubUrl(url: string): Promise<ParseResult> {
  // Parse github.com/owner/repo[/tree/branch]
  const match = url.match(/github\.com\/([^/]+)\/([^/\s?#]+)/);
  if (!match) throw new Error("Could not parse GitHub URL");
  const [, owner, repo] = match;

  // Fetch repo metadata + README
  const apiBase = `https://api.github.com/repos/${owner}/${repo}`;
  const headers = { "Accept": "application/vnd.github+json", "User-Agent": "AETHER-Ingestion/1.0" };

  const [repoRes, readmeRes, treeRes] = await Promise.allSettled([
    fetch(apiBase, { headers }),
    fetch(`${apiBase}/readme`, { headers }),
    fetch(`${apiBase}/git/trees/HEAD?recursive=1`, { headers }),
  ]);

  let repoMeta: Record<string, unknown> = {};
  let readmeText = "";
  const files: string[] = [];

  if (repoRes.status === "fulfilled" && repoRes.value.ok) {
    repoMeta = await repoRes.value.json() as Record<string, unknown>;
  }
  if (readmeRes.status === "fulfilled" && readmeRes.value.ok) {
    const data = await readmeRes.value.json() as { content?: string };
    if (data.content) readmeText = Buffer.from(data.content, "base64").toString("utf-8");
  }
  if (treeRes.status === "fulfilled" && treeRes.value.ok) {
    const data = await treeRes.value.json() as { tree?: Array<{ path: string; type: string }> };
    (data.tree ?? []).filter(f => f.type === "blob").forEach(f => files.push(f.path));
  }

  const extractedText = `Repository: ${owner}/${repo}\n\nDescription: ${repoMeta.description ?? "N/A"}\n\nREADME:\n${readmeText}\n\nFiles:\n${files.slice(0, 200).join("\n")}`;
  const units: RetrievableUnit[] = [
    unit("text", `GitHub repo: ${owner}/${repo}. ${repoMeta.description ?? ""}. Stars: ${repoMeta.stargazers_count ?? 0}. Language: ${repoMeta.language ?? "unknown"}.`, { owner, repo }),
    unit("text", readmeText.slice(0, 6000), { source: "README" }),
    unit("file", `File tree (${files.length} files): ${files.slice(0, 50).join(", ")}`, { fileCount: files.length }),
  ];

  return {
    extractedText,
    tables: [],
    metadata: { owner, repo, stars: repoMeta.stargazers_count, language: repoMeta.language, fileCount: files.length },
    retrievableUnits: units,
  };
}

export async function parseWebUrl(url: string): Promise<ParseResult> {
  const browserHeaders = {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Accept":
      "text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.7",
    "Accept-Language": "en-GB,en;q=0.9",
    "Accept-Encoding": "gzip, deflate, br",
    "Referer": new URL(url).origin,
  };
  const res = await fetch(url, {
    headers: browserHeaders,
    redirect: "follow",
    signal: AbortSignal.timeout(15000),
  });
  const contentType = res.headers.get("content-type") ?? "";
  const rawBytes = Buffer.from(await res.arrayBuffer());
  const rawText = rawBytes.toString("utf-8");

  const looksLikeBotChallenge =
    /just a moment|challenges\.cloudflare\.com|cf-browser-verification|enable javascript and cookies/i.test(
      rawText.slice(0, 4000),
    );
  if (!res.ok || looksLikeBotChallenge) {
    if (res.status === 403 || looksLikeBotChallenge) {
      throw new Error(
        `${url} is protected by a bot challenge (Cloudflare) and cannot be fetched automatically. Download the file from the site and upload it directly instead.`,
      );
    }
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }

  const ext = new URL(url).pathname.toLowerCase().split(".").pop() ?? "";
  const ct = contentType.toLowerCase();
  let structured: ParseResult | null = null;
  if (ext === "tsv" || ct.includes("tab-separated")) {
    structured = await parseCsv(rawBytes, "\t");
  } else if (ext === "csv" || ct.includes("csv")) {
    structured = await parseCsv(rawBytes);
  } else if (ext === "json" || (ct.includes("json") && !ct.includes("html"))) {
    structured = await parseJson(rawBytes);
  } else if (ext === "xlsx" || ext === "xls" || ct.includes("spreadsheetml") || ct.includes("ms-excel")) {
    structured = await parseXlsx(rawBytes);
  }
  if (structured) {
    return {
      ...structured,
      metadata: { ...structured.metadata, url, contentType, fetchedVia: "url" },
    };
  }

  const text = contentType.includes("html") ? stripHtml(rawText) : rawText;
  const paragraphs = text.split(/\n{2,}/).filter(p => p.trim().length > 30);

  return {
    extractedText: text.slice(0, 50000),
    tables: [],
    metadata: { url, contentType, charCount: text.length, paragraphCount: paragraphs.length },
    retrievableUnits: paragraphs.slice(0, 80).map(p => unit("text", p.trim(), { url })),
  };
}

// ─── dispatch ─────────────────────────────────────────────────────────────────

export async function parseSource(
  type: string,
  buf: Buffer | null,
  url: string | null,
): Promise<ParseResult> {
  switch (type) {
    case "txt":    return parseTxt(buf!);
    case "md":     return parseMd(buf!);
    case "json":   return parseJson(buf!);
    case "csv":    return parseCsv(buf!);
    case "xlsx":   return parseXlsx(buf!);
    case "pdf":    return parsePdf(buf!);
    case "zip":    return parseZip(buf!);
    case "github": return parseGithubUrl(url!);
    case "url":    return parseWebUrl(url!);
    default: throw new Error(`Unsupported source type: ${type}`);
  }
}

export function detectType(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  const map: Record<string, string> = { txt: "txt", md: "md", json: "json", csv: "csv", xlsx: "xlsx", xls: "xlsx", pdf: "pdf", zip: "zip" };
  return map[ext] ?? "txt";
}
