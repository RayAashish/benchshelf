import YAML from "yaml";

export interface CsvParseOptions {
  delimiter?: string;
  hasHeader?: boolean;
}

/**
 * Parses RFC-4180 CSV/TSV text (supporting quoted fields, escaped quotes, and multiline cells)
 * into a 2D array of trimmed rows.
 */
export function parseCsvRows(input: string, delimiter = ","): string[][] {
  const clean = input.replace(/^\uFEFF/, "");
  if (!clean.trim()) {
    throw new Error("Please enter or choose some CSV data first.");
  }

  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (inQuotes) {
    throw new Error("That CSV has an unclosed quotation mark.");
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => !(r.length === 1 && r[0].trim() === ""));
}

/**
 * Automatically picks the most likely delimiter from the first line of CSV text.
 */
export function detectCsvDelimiter(input: string): string {
  const firstLine = input.split(/\r?\n/, 1)[0] ?? "";
  const candidates = [",", ";", "\t", "|"];
  let best = ",";
  let bestCount = 0;
  for (const delim of candidates) {
    const count = firstLine.split(delim).length - 1;
    if (count > bestCount) {
      bestCount = count;
      best = delim;
    }
  }
  return best;
}

export function csvToJson(
  input: string,
  options: CsvParseOptions & { pretty?: boolean } = {}
): { json: string; rowCount: number } {
  const delimiter = options.delimiter || detectCsvDelimiter(input);
  const hasHeader = options.hasHeader ?? true;
  const rows = parseCsvRows(input, delimiter);

  if (rows.length === 0) {
    throw new Error("No CSV rows were found.");
  }

  let data: unknown[];
  if (hasHeader) {
    const headers = rows[0].map((h, idx) => h.trim() || `column_${idx + 1}`);
    data = rows.slice(1).map((cells) => {
      const obj: Record<string, string> = {};
      headers.forEach((header, idx) => {
        obj[header] = cells[idx] ?? "";
      });
      return obj;
    });
  } else {
    data = rows;
  }

  return {
    json: JSON.stringify(data, null, options.pretty === false ? 0 : 2),
    rowCount: data.length,
  };
}

function escapeCsvCell(value: unknown, delimiter: string): string {
  const str =
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);
  if (str.includes(delimiter) || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function jsonToCsv(input: string, delimiter = ","): { csv: string; rowCount: number } {
  if (!input.trim()) {
    throw new Error("Please paste a JSON array first.");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (err) {
    throw new Error(
      `That does not look like valid JSON (${err instanceof Error ? err.message : "parse error"}).`
    );
  }

  const rowsInput = Array.isArray(parsed) ? parsed : [parsed];
  if (rowsInput.length === 0) {
    throw new Error("The JSON array is empty.");
  }

  if (rowsInput.every((item) => Array.isArray(item))) {
    const lines = (rowsInput as unknown[][]).map((arr) =>
      arr.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter)
    );
    return { csv: lines.join("\n"), rowCount: lines.length };
  }

  const headerSet = new Set<string>();
  const normalizedObjects: Record<string, unknown>[] = rowsInput.map((item) => {
    if (item && typeof item === "object" && !Array.isArray(item)) {
      const record = item as Record<string, unknown>;
      Object.keys(record).forEach((k) => headerSet.add(k));
      return record;
    }
    headerSet.add("value");
    return { value: item };
  });

  const headers = Array.from(headerSet);
  const lines = [
    headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter),
    ...normalizedObjects.map((obj) =>
      headers.map((h) => escapeCsvCell(obj[h], delimiter)).join(delimiter)
    ),
  ];

  return { csv: lines.join("\n"), rowCount: normalizedObjects.length };
}

export function convertYamlAndJson(
  input: string,
  direction: "yaml-to-json" | "json-to-yaml",
  indent = 2
): string {
  if (!input.trim()) {
    throw new Error("Please enter some YAML or JSON text first.");
  }

  if (direction === "yaml-to-json") {
    let parsed: unknown;
    try {
      parsed = YAML.parse(input);
    } catch (err) {
      throw new Error(
        `Could not read that YAML (${err instanceof Error ? err.message : "syntax error"}).`
      );
    }
    if (parsed === undefined) {
      throw new Error("No YAML data was found.");
    }
    return JSON.stringify(parsed, null, indent);
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(input);
  } catch (err) {
    throw new Error(
      `That does not look like valid JSON (${err instanceof Error ? err.message : "syntax error"}).`
    );
  }
  return YAML.stringify(parsedJson, { indent });
}

export function formatJsonText(
  input: string,
  mode: "pretty-2" | "pretty-4" | "minify"
): { formatted: string; valid: true } {
  if (!input.trim()) {
    throw new Error("Please paste some JSON first.");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (err) {
    throw new Error(
      `Invalid JSON: ${err instanceof Error ? err.message : "check commas and quotes."}`
    );
  }

  if (mode === "minify") {
    return { formatted: JSON.stringify(parsed), valid: true };
  }
  const spaces = mode === "pretty-4" ? 4 : 2;
  return { formatted: JSON.stringify(parsed, null, spaces), valid: true };
}
