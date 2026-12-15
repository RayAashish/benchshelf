import { csvToJson, detectCsvDelimiter, jsonToCsv, parseCsvRows } from "./dataConvert";

export interface ColumnProfile {
  name: string;
  nonEmptyCount: number;
  emptyCount: number;
  uniqueCount: number;
  inferredType: "number" | "boolean" | "date" | "text";
  min?: number;
  max?: number;
  mean?: number;
}

function escapeCsvCell(value: unknown, delimiter: string): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (str.includes(delimiter) || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function serializeCsvRows(rows: string[][], delimiter = ","): string {
  return rows
    .map((row) => row.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter))
    .join("\n");
}

/**
 * Profiles every column in a CSV document (types, blanks, unique values, numeric min/max/mean).
 */
export function analyzeCsv(input: string): {
  rowCount: number;
  columnCount: number;
  columns: ColumnProfile[];
  summaryText: string;
} {
  const delimiter = detectCsvDelimiter(input);
  const rows = parseCsvRows(input, delimiter);
  const headers = rows[0].map((h, i) => h.trim() || `Column ${i + 1}`);
  const body = rows.slice(1);

  const columns: ColumnProfile[] = headers.map((name, colIdx) => {
    const vals = body.map((r) => (r[colIdx] ?? "").trim());
    const nonEmpty = vals.filter((v) => v.length > 0);
    const nums = nonEmpty.map((v) => Number(v)).filter((n) => Number.isFinite(n));
    const bools = nonEmpty.filter((v) => /^(true|false|yes|no)$/i.test(v));
    const dates = nonEmpty.filter((v) => /^\d{4}-\d{2}-\d{2}/.test(v));

    let inferredType: ColumnProfile["inferredType"] = "text";
    if (nonEmpty.length > 0 && nums.length === nonEmpty.length) inferredType = "number";
    else if (nonEmpty.length > 0 && bools.length === nonEmpty.length) inferredType = "boolean";
    else if (nonEmpty.length > 0 && dates.length === nonEmpty.length) inferredType = "date";

    const profile: ColumnProfile = {
      name,
      nonEmptyCount: nonEmpty.length,
      emptyCount: vals.length - nonEmpty.length,
      uniqueCount: new Set(nonEmpty).size,
      inferredType,
    };
    if (inferredType === "number" && nums.length > 0) {
      profile.min = Math.min(...nums);
      profile.max = Math.max(...nums);
      profile.mean = Number((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(4));
    }
    return profile;
  });

  const summaryText = columns
    .map((c) => {
      const stats =
        c.inferredType === "number" && c.min !== undefined
          ? ` | min=${c.min}, max=${c.max}, avg=${c.mean}`
          : "";
      return `${c.name} (${c.inferredType}): ${c.nonEmptyCount} filled, ${c.emptyCount} blank, ${c.uniqueCount} unique${stats}`;
    })
    .join("\n");

  return { rowCount: body.length, columnCount: headers.length, columns, summaryText };
}

export function cleanCsv(input: string): { csv: string; rowCount: number } {
  const delimiter = detectCsvDelimiter(input);
  const rows = parseCsvRows(input, delimiter);
  const width = Math.max(...rows.map((r) => r.length));
  const cleaned = rows
    .filter((r) => r.some((cell) => cell.trim() !== ""))
    .map((r) => {
      const padded = [...r];
      while (padded.length < width) padded.push("");
      return padded.map((cell) => cell.trim().replace(/\s+/g, " "));
    });
  return { csv: serializeCsvRows(cleaned, ","), rowCount: cleaned.length };
}

export function convertCsvDelimiter(
  input: string,
  targetDelimiter: "," | "\t" | ";" | "|"
): { output: string; rowCount: number } {
  const srcDelim = detectCsvDelimiter(input);
  const rows = parseCsvRows(input, srcDelim);
  return { output: serializeCsvRows(rows, targetDelimiter), rowCount: rows.length };
}

export function dedupeCsvRows(input: string): {
  csv: string;
  removedCount: number;
  keptCount: number;
} {
  const delim = detectCsvDelimiter(input);
  const rows = parseCsvRows(input, delim);
  if (rows.length <= 1)
    return { csv: serializeCsvRows(rows, delim), removedCount: 0, keptCount: rows.length };
  const [header, ...body] = rows;
  const seen = new Set<string>();
  const kept: string[][] = [header];
  for (const r of body) {
    const sig = JSON.stringify(r);
    if (!seen.has(sig)) {
      seen.add(sig);
      kept.push(r);
    }
  }
  return {
    csv: serializeCsvRows(kept, delim),
    removedCount: body.length - (kept.length - 1),
    keptCount: kept.length - 1,
  };
}

export function formatCsvTable(input: string): string {
  const delim = detectCsvDelimiter(input);
  const rows = parseCsvRows(input, delim);
  const cols = Math.max(...rows.map((r) => r.length));
  const widths = Array.from({ length: cols }, (_, c) =>
    Math.max(...rows.map((r) => (r[c] ?? "").length), 3)
  );
  return rows
    .map((r, idx) => {
      const line = widths.map((w, c) => (r[c] ?? "").padEnd(w, " ")).join(" | ");
      if (idx === 0) {
        const sep = widths.map((w) => "-".repeat(w)).join("-+-");
        return `${line}\n${sep}`;
      }
      return line;
    })
    .join("\n");
}

export function mergeCsvColumns(input: string, separator = " "): string {
  const delim = detectCsvDelimiter(input);
  const rows = parseCsvRows(input, delim);
  if (rows[0].length < 2) {
    throw new Error("Need at least two columns in the CSV to merge columns.");
  }
  const [header, ...body] = rows;
  const mergedHeader = [`${header[0]}_${header[1]}`, ...header.slice(2)];
  const mergedRows = body.map((r) => [
    `${r[0] ?? ""}${separator}${r[1] ?? ""}`.trim(),
    ...r.slice(2),
  ]);
  return serializeCsvRows([mergedHeader, ...mergedRows], delim);
}

export function splitCsvFirstColumn(input: string, splitBy = " "): string {
  const delim = detectCsvDelimiter(input);
  const rows = parseCsvRows(input, delim);
  const [header, ...body] = rows;
  const nextHeader = [`${header[0]}_part1`, `${header[0]}_part2`, ...header.slice(1)];
  const nextBody = body.map((r) => {
    const val = r[0] ?? "";
    const idx = val.indexOf(splitBy);
    if (idx < 0) return [val, "", ...r.slice(1)];
    return [val.slice(0, idx).trim(), val.slice(idx + splitBy.length).trim(), ...r.slice(1)];
  });
  return serializeCsvRows([nextHeader, ...nextBody], delim);
}

export function findCsvMissing(input: string): { report: string; missingCount: number } {
  const delim = detectCsvDelimiter(input);
  const rows = parseCsvRows(input, delim);
  const headers = rows[0];
  const issues: string[] = [];
  let missingCount = 0;
  for (let r = 1; r < rows.length; r += 1) {
    for (let c = 0; c < headers.length; c += 1) {
      const cell = (rows[r][c] ?? "").trim();
      if (!cell || /^(null|n\/a|na|-)$/i.test(cell)) {
        missingCount += 1;
        issues.push(`Row ${r}, column "${headers[c] || c + 1}" is empty`);
      }
    }
  }
  return {
    missingCount,
    report:
      missingCount === 0
        ? `Checked ${rows.length - 1} rows across ${headers.length} columns: zero missing cells.`
        : `Found ${missingCount} missing value(s):\n${issues.join("\n")}`,
  };
}

export function sortFilterCsv(
  input: string,
  options: { filterText?: string; columnIndex?: number; order?: "asc" | "desc" }
): string {
  const delim = detectCsvDelimiter(input);
  const rows = parseCsvRows(input, delim);
  if (rows.length <= 1) return serializeCsvRows(rows, delim);
  const [header, ...body] = rows;
  const colIdx = Math.max(0, Math.min(header.length - 1, options.columnIndex ?? 0));
  const needle = (options.filterText ?? "").trim().toLowerCase();
  const filtered = needle
    ? body.filter((r) => r.some((cell) => cell.toLowerCase().includes(needle)))
    : [...body];
  filtered.sort((a, b) => {
    const va = a[colIdx] ?? "";
    const vb = b[colIdx] ?? "";
    const na = Number(va);
    const nb = Number(vb);
    const cmp =
      va !== "" && vb !== "" && Number.isFinite(na) && Number.isFinite(nb)
        ? na - nb
        : va.localeCompare(vb);
    return options.order === "desc" ? -cmp : cmp;
  });
  return serializeCsvRows([header, ...filtered], delim);
}

export function validateCsv(input: string): { valid: boolean; report: string } {
  const delim = detectCsvDelimiter(input);
  const rows = parseCsvRows(input, delim);
  const expectedCols = rows[0].length;
  const uneven: number[] = [];
  rows.forEach((r, idx) => {
    if (r.length !== expectedCols) uneven.push(idx + 1);
  });
  if (uneven.length > 0) {
    return {
      valid: false,
      report: `Header has ${expectedCols} columns, but row(s) ${uneven.join(", ")} differ.`,
    };
  }
  return {
    valid: true,
    report: `Valid CSV (${rows.length} rows, ${expectedCols} columns, delimiter "${delim === "\t" ? "TAB" : delim}").`,
  };
}

function sqlEscape(val: unknown): string {
  if (val === null || val === undefined || val === "") return "NULL";
  if (typeof val === "number" && Number.isFinite(val)) return String(val);
  if (typeof val === "boolean") return val ? "TRUE" : "FALSE";
  const str = String(val);
  if (/^-?\d+(\.\d+)?$/.test(str)) return str;
  return `'${str.replaceAll("'", "''")}'`;
}

export function csvToSql(input: string, tableName = "records"): string {
  const safeTable = tableName.replace(/[^a-zA-Z0-9_]/g, "_") || "records";
  const delim = detectCsvDelimiter(input);
  const rows = parseCsvRows(input, delim);
  if (rows.length < 2) throw new Error("CSV needs a header row and at least one data row.");
  const cols = rows[0].map((c, i) => c.trim().replace(/[^a-zA-Z0-9_]/g, "_") || `col_${i + 1}`);
  const create = `CREATE TABLE ${safeTable} (\n${cols.map((c) => `  ${c} TEXT`).join(",\n")}\n);`;
  const inserts = rows
    .slice(1)
    .map(
      (r) =>
        `INSERT INTO ${safeTable} (${cols.join(", ")}) VALUES (${cols
          .map((_, i) => sqlEscape(r[i] ?? ""))
          .join(", ")});`
    );
  return `${create}\n\n${inserts.join("\n")}`;
}

export function jsonToSql(input: string, tableName = "items"): string {
  const { csv } = jsonToCsv(input);
  return csvToSql(csv, tableName);
}

export function buildCsvChartSvg(input: string, chartType: "bar" | "line" = "bar"): string {
  const delim = detectCsvDelimiter(input);
  const rows = parseCsvRows(input, delim);
  if (rows.length < 2) throw new Error("CSV needs at least a header row and one data row.");
  const body = rows.slice(1, 21);
  const labels = body.map((r, i) => (r[0] || `Row ${i + 1}`).slice(0, 14));
  const colIdx = Math.max(
    0,
    rows[0].findIndex((_, idx) =>
      body.some((r) => Number.isFinite(Number(r[idx])) && (r[idx] ?? "").trim() !== "")
    )
  );
  const values = body.map((r) => Number(r[colIdx]) || 0);
  const maxVal = Math.max(...values, 1);

  const w = 680;
  const h = 320;
  const padL = 50;
  const padB = 45;
  const plotW = w - padL - 30;
  const plotH = h - 40 - padB;
  const step = plotW / Math.max(1, values.length);

  let shapes = "";
  if (chartType === "bar") {
    shapes = values
      .map((v, i) => {
        const barH = Math.max(2, (Math.max(0, v) / maxVal) * plotH);
        const x = padL + i * step + step * 0.15;
        const bw = Math.max(6, step * 0.7);
        const y = 30 + plotH - barH;
        return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${barH.toFixed(1)}" rx="4" fill="#2F5BEA" />`;
      })
      .join("");
  } else {
    const pts = values
      .map((v, i) => {
        const x = padL + i * step + step * 0.5;
        const y = 30 + plotH - (Math.max(0, v) / maxVal) * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
    shapes = `<polyline fill="none" stroke="#2F5BEA" stroke-width="3" points="${pts}" />`;
  }

  const labelEls = labels
    .map((lbl, i) => {
      const x = padL + i * step + step * 0.5;
      return `<text x="${x.toFixed(1)}" y="${h - 18}" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" fill="#5F5E5A">${lbl.replace(/[<>&]/g, "")}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#FFFFFF"/><line x1="${padL}" y1="${30 + plotH}" x2="${w - 20}" y2="${30 + plotH}" stroke="#D6D4CD"/>${shapes}${labelEls}</svg>`;
}

// ---- JSON Transforms ----

function parseJsonStrict(input: string): unknown {
  if (!input.trim()) throw new Error("Please paste some JSON first.");
  try {
    return JSON.parse(input);
  } catch (err) {
    throw new Error(`Invalid JSON: ${err instanceof Error ? err.message : "check syntax"}`);
  }
}

export function jsonSortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(jsonSortKeysDeep);
  if (value && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const k of Object.keys(value as Record<string, unknown>).sort((a, b) =>
      a.localeCompare(b)
    )) {
      sorted[k] = jsonSortKeysDeep((value as Record<string, unknown>)[k]);
    }
    return sorted;
  }
  return value;
}

export function flattenJsonObject(input: string, separator = "."): string {
  const obj = parseJsonStrict(input);
  const out: Record<string, unknown> = {};
  const walk = (curr: unknown, prefix: string) => {
    if (Array.isArray(curr)) {
      if (curr.length === 0) out[prefix] = [];
      else curr.forEach((v, i) => walk(v, `${prefix}[${i}]`));
    } else if (curr && typeof curr === "object") {
      const keys = Object.keys(curr as Record<string, unknown>);
      if (keys.length === 0) out[prefix] = {};
      else
        keys.forEach((k) =>
          walk((curr as Record<string, unknown>)[k], prefix ? `${prefix}${separator}${k}` : k)
        );
    } else {
      out[prefix || "value"] = curr;
    }
  };
  walk(obj, "");
  return JSON.stringify(out, null, 2);
}

export function unflattenJsonObject(input: string, separator = "."): string {
  const flat = parseJsonStrict(input);
  if (!flat || typeof flat !== "object" || Array.isArray(flat)) {
    throw new Error("Please provide a flat JSON object to unflatten.");
  }
  const root: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(flat as Record<string, unknown>)) {
    const tokens: Array<string | number> = [];
    for (const part of key.split(separator)) {
      const bracketRe = /([^[\]]+)|\[(\d+)\]/g;
      let m: RegExpExecArray | null;
      while ((m = bracketRe.exec(part)) !== null) {
        tokens.push(m[2] !== undefined ? Number(m[2]) : m[1]);
      }
    }
    let cur: Record<string | number, unknown> = root;
    tokens.forEach((tok, idx) => {
      if (idx === tokens.length - 1) {
        cur[tok] = val;
      } else {
        const nextIsNum = typeof tokens[idx + 1] === "number";
        if (!cur[tok] || typeof cur[tok] !== "object") {
          cur[tok] = nextIsNum ? [] : {};
        }
        cur = cur[tok] as Record<string | number, unknown>;
      }
    });
  }
  return JSON.stringify(root, null, 2);
}

export function queryJsonPath(input: string, expr: string): string {
  const root = parseJsonStrict(input);
  const pathStr = expr.trim().replace(/^\$\.?/, "");
  if (!pathStr) return JSON.stringify(root, null, 2);
  let results: unknown[] = [root];

  const segments = pathStr.match(/(\*\*|\*|\[\*\]|\[\d+\]|[^.[\]]+)/g) ?? [];
  for (const seg of segments) {
    const next: unknown[] = [];
    if (seg === "*" || seg === "[*]") {
      for (const cur of results) {
        if (Array.isArray(cur)) next.push(...cur);
        else if (cur && typeof cur === "object") next.push(...Object.values(cur));
      }
    } else if (/^\[\d+\]$/.test(seg)) {
      const idx = Number(seg.slice(1, -1));
      for (const cur of results) {
        if (Array.isArray(cur) && idx < cur.length) next.push(cur[idx]);
      }
    } else {
      for (const cur of results) {
        if (
          cur &&
          typeof cur === "object" &&
          !Array.isArray(cur) &&
          seg in (cur as Record<string, unknown>)
        ) {
          next.push((cur as Record<string, unknown>)[seg]);
        }
      }
    }
    results = next;
  }
  return JSON.stringify(results.length === 1 ? results[0] : results, null, 2);
}

export function jsonDiffReport(leftRaw: string, rightRaw: string): string {
  const a = parseJsonStrict(leftRaw);
  const b = parseJsonStrict(rightRaw);
  const diffs: string[] = [];
  const walk = (x: unknown, y: unknown, p: string) => {
    if (Object.is(x, y)) return;
    if (
      typeof x !== typeof y ||
      x === null ||
      y === null ||
      Array.isArray(x) !== Array.isArray(y)
    ) {
      diffs.push(`~ ${p || "$"}: ${JSON.stringify(x)} -> ${JSON.stringify(y)}`);
      return;
    }
    if (typeof x === "object" && typeof y === "object") {
      const keys = new Set([...Object.keys(x as object), ...Object.keys(y as object)]);
      for (const k of keys) {
        const pathKey = Array.isArray(x) ? `${p}[${k}]` : p ? `${p}.${k}` : k;
        const xo = x as Record<string, unknown>;
        const yo = y as Record<string, unknown>;
        if (!(k in xo)) diffs.push(`+ ${pathKey}: ${JSON.stringify(yo[k])}`);
        else if (!(k in yo)) diffs.push(`- ${pathKey}: ${JSON.stringify(xo[k])}`);
        else walk(xo[k], yo[k], pathKey);
      }
      return;
    }
    diffs.push(`~ ${p || "$"}: ${JSON.stringify(x)} -> ${JSON.stringify(y)}`);
  };
  walk(a, b, "");
  return diffs.length === 0 ? "Both JSON documents are identical." : diffs.join("\n");
}

function toPascal(s: string): string {
  return (
    s
      .replace(/[^a-zA-Z0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join("") || "Item"
  );
}

export function jsonToTypeScript(input: string, rootName = "Root"): string {
  const parsed = parseJsonStrict(input);
  const interfaces = new Map<string, string>();

  const infer = (val: unknown, nameHint: string): string => {
    if (val === null) return "null";
    if (Array.isArray(val)) {
      if (val.length === 0) return "unknown[]";
      const t = infer(val[0], `${nameHint}Item`);
      return t.includes(" ") ? `(${t})[]` : `${t}[]`;
    }
    if (typeof val === "object") {
      const ifaceName = toPascal(nameHint);
      const fields = Object.entries(val as Record<string, unknown>).map(([k, v]) => {
        const keyOut = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
        return `  ${keyOut}: ${infer(v, k)};`;
      });
      interfaces.set(ifaceName, `export interface ${ifaceName} {\n${fields.join("\n")}\n}`);
      return ifaceName;
    }
    return typeof val;
  };

  const topType = infer(parsed, rootName);
  const list = Array.from(interfaces.values());
  if (!interfaces.has(toPascal(rootName))) {
    list.unshift(`export type ${toPascal(rootName)} = ${topType};`);
  }
  return list.join("\n\n");
}

export function inferJsonSchema(input: string): string {
  const parsed = parseJsonStrict(input);
  const schemaOf = (v: unknown): Record<string, unknown> => {
    if (v === null) return { type: "null" };
    if (Array.isArray(v)) {
      return { type: "array", items: v.length > 0 ? schemaOf(v[0]) : {} };
    }
    if (typeof v === "object") {
      const obj = v as Record<string, unknown>;
      const properties: Record<string, unknown> = {};
      for (const [k, val] of Object.entries(obj)) properties[k] = schemaOf(val);
      return { type: "object", properties, required: Object.keys(obj) };
    }
    if (typeof v === "number") return { type: Number.isInteger(v) ? "integer" : "number" };
    return { type: typeof v };
  };
  return JSON.stringify(
    {
      $comment: "Generated locally by Benchshelf (JSON Schema Draft 2020-12)",
      ...schemaOf(parsed),
    },
    null,
    2
  );
}

// ---- Mock Data & Statistics ----

const SAMPLE_FIRST = ["Aarav", "Maya", "Liam", "Noah", "Sofia", "Hana", "David", "Priya"];
const SAMPLE_LAST = ["Patel", "Chen", "Miller", "Garcia", "Kim", "Silva", "Tanaka", "Brown"];
const SAMPLE_CITIES = [
  "Austin",
  "Toronto",
  "London",
  "Tokyo",
  "Berlin",
  "Sydney",
  "Seattle",
  "Pune",
];

export function generateMockRecords(count: number, seed = 42): Array<Record<string, unknown>> {
  const n = Math.max(1, Math.min(500, Math.round(count)));
  let s = seed | 1;
  const nextInt = (max: number) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s % max;
  };
  return Array.from({ length: n }, (_, i) => {
    const first = SAMPLE_FIRST[nextInt(SAMPLE_FIRST.length)];
    const last = SAMPLE_LAST[nextInt(SAMPLE_LAST.length)];
    const city = SAMPLE_CITIES[nextInt(SAMPLE_CITIES.length)];
    const score = 50 + nextInt(50);
    return {
      id: i + 1,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i + 1}@example.com`,
      city,
      score,
      active: score >= 65,
    };
  });
}

export function generateMockOutput(format: "csv" | "json", count = 10): string {
  const rows = generateMockRecords(count);
  const jsonText = JSON.stringify(rows, null, 2);
  return format === "json" ? jsonText : jsonToCsv(jsonText).csv;
}

export function computeStatistics(
  rawNumbers: string,
  percentile = 95
): {
  count: number;
  sum: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  popStdDev: number;
  sampleStdDev: number;
  percentileValue: number;
  summary: string;
} {
  const tokens = rawNumbers
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (tokens.length === 0) {
    throw new Error(
      "Please enter at least one number (separated by spaces, commas, or new lines)."
    );
  }
  const nums = tokens.map((t) => Number(t));
  if (nums.some((n) => !Number.isFinite(n))) {
    throw new Error("All entries must be valid numbers.");
  }
  const sorted = [...nums].sort((a, b) => a - b);
  const n = sorted.length;
  const sum = sorted.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const mid = Math.floor(n / 2);
  const median = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const sqDiffs = sorted.reduce((a, b) => a + (b - mean) ** 2, 0);
  const popStdDev = Math.sqrt(sqDiffs / n);
  const sampleStdDev = n > 1 ? Math.sqrt(sqDiffs / (n - 1)) : 0;

  const p = Math.max(0, Math.min(100, percentile)) / 100;
  const rank = p * (n - 1);
  const lo = Math.floor(rank);
  const hi = Math.ceil(rank);
  const percentileValue = sorted[lo] + (sorted[hi] - sorted[lo]) * (rank - lo);

  const summary = [
    `Count: ${n}`,
    `Sum: ${sum.toFixed(4).replace(/\.?0+$/, "")}`,
    `Mean: ${mean.toFixed(4).replace(/\.?0+$/, "")}`,
    `Median: ${median.toFixed(4).replace(/\.?0+$/, "")}`,
    `Min / Max: ${sorted[0]} / ${sorted[n - 1]}`,
    `Population StdDev: ${popStdDev.toFixed(4)}`,
    `Sample StdDev: ${sampleStdDev.toFixed(4)}`,
    `P${percentile}: ${percentileValue.toFixed(4).replace(/\.?0+$/, "")}`,
  ].join("\n");

  return {
    count: n,
    sum,
    mean,
    median,
    min: sorted[0],
    max: sorted[n - 1],
    popStdDev,
    sampleStdDev,
    percentileValue,
    summary,
  };
}

export { csvToJson, jsonToCsv };
