import QRCode from "qrcode";
import { parseCsvRows } from "./dataConvert";
import { calculateAgeDetails } from "./dateTimeEngine";
import { detectFileSignature } from "./fileToolsEngine";
import { createZipArchive, extractZipArchive } from "./zipEngine";

// 1. Checksum Verifier
export async function verifyFileChecksum(
  bytes: Uint8Array,
  expectedHash: string,
  forcedAlgo?: "SHA-256" | "SHA-384" | "SHA-512" | "SHA-1"
) {
  const cleanExpected = expectedHash.trim().toLowerCase().replace(/\s+/g, "");
  if (!/^[0-9a-f]+$/.test(cleanExpected)) {
    throw new Error("Paste a valid hexadecimal checksum (0–9, a–f).");
  }
  const algo =
    forcedAlgo ??
    (cleanExpected.length === 40
      ? "SHA-1"
      : cleanExpected.length === 96
        ? "SHA-384"
        : cleanExpected.length === 128
          ? "SHA-512"
          : "SHA-256");

  const digestBuf = await crypto.subtle.digest(algo, Uint8Array.from(bytes));
  const actual = Array.from(new Uint8Array(digestBuf), (b) => b.toString(16).padStart(2, "0")).join(
    ""
  );
  return {
    algorithm: algo,
    actual,
    expected: cleanExpected,
    matches: actual === cleanExpected,
  };
}

// 2. Batch CSV QR Generator
export async function buildQrZipFromCsv(
  csvText: string,
  valueColumn = 0
): Promise<{ zipBytes: Uint8Array; count: number; items: Array<{ name: string; value: string }> }> {
  const rows = parseCsvRows(csvText, ",");
  if (rows.length === 0) throw new Error("Paste CSV lines or rows with text/links to encode.");
  const startRow =
    rows.length > 1 &&
    /^(?:url|text|link|value|code|label|name|title)$/i.test((rows[0][valueColumn] ?? "").trim())
      ? 1
      : 0;
  const entries: Array<{ name: string; bytes: Uint8Array }> = [];
  const items: Array<{ name: string; value: string }> = [];

  for (let i = startRow; i < rows.length; i++) {
    const val = (rows[i][valueColumn] ?? "").trim();
    if (!val) continue;
    const dataUrl = await QRCode.toDataURL(val, { margin: 2, width: 400 });
    const png = Uint8Array.from(atob(dataUrl.split(",")[1]), (c) => c.charCodeAt(0));
    const idx = items.length + 1;
    const safeSlug =
      val
        .toLowerCase()
        .replace(/^(?:https|http):[/]{2}/i, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 28) || `code-${idx}`;
    const filename = `qr-${String(idx).padStart(3, "0")}-${safeSlug}.png`;
    entries.push({ name: filename, bytes: png });
    items.push({ name: filename, value: val });
  }
  if (entries.length === 0) throw new Error("No non-empty values found in that CSV column.");
  const zipBytes = await createZipArchive(entries, "balanced");
  return { zipBytes, count: items.length, items };
}

// 3. Smart File Converter Router
export function suggestToolsForFile(bytes: Uint8Array, filename: string) {
  const sig = detectFileSignature(bytes, filename);
  const suggestions: Record<string, Array<{ toolId: string; label: string; reason: string }>> = {
    Image: [
      {
        toolId: "image-compress",
        label: "Compress image",
        reason: "Shrink photo file size cleanly",
      },
      {
        toolId: "image-resize-exact",
        label: "Resize to exact size",
        reason: "Match exact px / mm / cm rules",
      },
      {
        toolId: "image-convert",
        label: "Convert image format",
        reason: "Switch between JPG, PNG, and WebP",
      },
      {
        toolId: "exif-remover",
        label: "Strip EXIF metadata",
        reason: "Remove GPS & camera details",
      },
      { toolId: "images-to-pdf", label: "Convert to PDF", reason: "Wrap into A4 or Letter PDF" },
    ],
    Document: [
      { toolId: "pdf-compress", label: "Compress PDF", reason: "Reduce PDF attachment size" },
      {
        toolId: "pdf-compress-to-size",
        label: "PDF under target KB",
        reason: "Hit a portal file limit",
      },
      { toolId: "pdf-to-images", label: "PDF pages to images", reason: "Save pages as PNG or JPG" },
      { toolId: "pdf-form-filler", label: "Fill PDF form", reason: "Edit fillable form boxes" },
    ],
    Archive: [
      { toolId: "zip-extract", label: "Extract ZIP", reason: "Inspect or unpack archive files" },
      {
        toolId: "checksum-verifier",
        label: "Verify checksum",
        reason: "Compare SHA-256 integrity",
      },
    ],
    Audio: [
      {
        toolId: "audio-converter",
        label: "Convert audio",
        reason: "Switch MP3, WAV, M4A, or FLAC",
      },
      { toolId: "audio-trim", label: "Trim audio", reason: "Cut start and end timestamps" },
      {
        toolId: "media-metadata-editor",
        label: "Edit audio tags",
        reason: "Update title, artist, album",
      },
    ],
    Media: [
      { toolId: "video-compress", label: "Compress video", reason: "Shrink MP4/MOV size locally" },
      {
        toolId: "video-converter",
        label: "Convert video format",
        reason: "Save as MP4, WebM, or MOV",
      },
      {
        toolId: "extract-audio",
        label: "Extract audio track",
        reason: "Save audio stream as MP3/WAV",
      },
      {
        toolId: "media-metadata-editor",
        label: "Edit media tags",
        reason: "Update or clear video metadata",
      },
    ],
    Text: [
      { toolId: "csv-json", label: "CSV to JSON", reason: "Convert spreadsheet CSV data" },
      { toolId: "json-formatter", label: "Format JSON", reason: "Beautify or validate JSON" },
      { toolId: "markdown-preview", label: "Preview Markdown", reason: "Render Markdown notes" },
      {
        toolId: "clipboard-cleaner",
        label: "Clean formatting",
        reason: "Strip messy quotes/spaces",
      },
    ],
  };

  if (sig.extension === "heic") {
    suggestions.Image.unshift({
      toolId: "heic-to-jpg",
      label: "HEIC to JPG",
      reason: "Convert iPhone photo for forms & web",
    });
  }

  return {
    signature: sig,
    recommended: suggestions[sig.categoryHint] ?? [
      { toolId: "encrypt-file", label: "Encrypt file", reason: "Lock with AES-256-GCM password" },
      {
        toolId: "file-info",
        label: "Inspect file details",
        reason: "View bytes, magic header & SHA-256",
      },
      { toolId: "zip-create", label: "Create ZIP archive", reason: "Compress file into .zip" },
    ],
  };
}

// 4. Batch Text Extractor
export async function extractTextBatch(
  files: Array<{ name: string; bytes: Uint8Array }>
): Promise<{ combinedText: string; totalChars: number; fileCount: number }> {
  if (files.length === 0) throw new Error("Add one or more files to extract text from.");
  const sections: string[] = [];
  for (const f of files) {
    let text = new TextDecoder().decode(f.bytes);
    if (f.name.toLowerCase().endsWith(".html") || f.name.toLowerCase().endsWith(".htm")) {
      text = text
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }
    sections.push(`===== ${f.name} =====\n${text.trim()}`);
  }
  const combinedText = sections.join("\n\n");
  return {
    combinedText,
    totalChars: combinedText.length,
    fileCount: files.length,
  };
}

// 5. Clipboard & Rich-Text Cleaner
export function cleanClipboardText(
  input: string,
  opts: { straightQuotes?: boolean; stripHtml?: boolean; collapseBlankLines?: boolean } = {}
): { cleaned: string; removedCount: number } {
  if (!input) return { cleaned: "", removedCount: 0 };
  let out = input;
  const startLen = out.length;

  // Zero-width chars, BOM, invisible separators, NBSP -> normal space
  out = out.replace(/[\u200B-\u200D\uFEFF\u2060\u2063]/g, "").replace(/\u00A0/g, " ");

  if (opts.stripHtml !== false) {
    out = out.replace(/<[^>]+>/g, "");
  }
  if (opts.straightQuotes !== false) {
    out = out
      .replace(/[\u201C\u201D\u201E]/g, '"')
      .replace(/[\u2018\u2019\u201A]/g, "'")
      .replace(/[\u2013\u2014]/g, "-");
  }
  out = out
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .replace(/[ \t]{2,}/g, " ");
  if (opts.collapseBlankLines !== false) {
    out = out.replace(/\n{3,}/g, "\n\n");
  }
  out = out.trim();
  return {
    cleaned: out,
    removedCount: Math.max(0, startLen - out.length),
  };
}

// 6. DOB -> Age & Eligibility Milestones
export function calculateEligibilityMilestones(
  birthDateIso: string,
  asOfIso?: string,
  customMinAge = 18
) {
  const age = calculateAgeDetails(birthDateIso, asOfIso);
  const milestones = [
    { label: "Primary school age (5+)", minAge: 5 },
    { label: "Teen work permit baseline (14+)", minAge: 14 },
    { label: "Driving permit age (16+)", minAge: 16 },
    { label: "Legal adult / Voting baseline (18+)", minAge: 18 },
    { label: "Young adult threshold (21+)", minAge: 21 },
    { label: "Standard car rental baseline (25+)", minAge: 25 },
    { label: "Senior eligibility baseline (60+)", minAge: 60 },
    { label: "Retirement baseline (65+)", minAge: 65 },
  ];
  return {
    age,
    customEligible: age.years >= customMinAge,
    milestones: milestones.map((m) => ({
      ...m,
      eligible: age.years >= m.minAge,
      yearsRemaining: Math.max(0, m.minAge - age.years),
    })),
  };
}

// 7. Group Expense / Budget Splitter (Currency-free)
export function settleGroupExpenses(linesInput: string) {
  const rows = linesInput
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (rows.length < 2)
    throw new Error("Enter at least two people with amounts paid (for example 'Alex: 60').");

  const totalsByPerson = new Map<string, number>();
  for (const row of rows) {
    const m = row.match(/^([^:,]+)\s*[:,\s]\s*(-?\d+(?:\.\d+)?)$/);
    if (!m) throw new Error(`Could not read "${row}". Use "Name: amount".`);
    const name = m[1].trim();
    const amt = Number(m[2]);
    if (amt < 0) throw new Error("Paid amounts cannot be negative.");
    totalsByPerson.set(name, (totalsByPerson.get(name) ?? 0) + amt);
  }

  const members = Array.from(totalsByPerson.entries());
  const grandTotal = members.reduce((a, [, v]) => a + v, 0);
  const equalShare = grandTotal / members.length;
  const debtors: Array<{ name: string; amount: number }> = [];
  const creditors: Array<{ name: string; amount: number }> = [];

  for (const [name, paid] of members) {
    const net = Number((paid - equalShare).toFixed(2));
    if (net < -0.005) debtors.push({ name, amount: -net });
    else if (net > 0.005) creditors.push({ name, amount: net });
  }

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transfers: Array<{ from: string; to: string; amount: number }> = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    if (pay > 0.005) {
      transfers.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: Number(pay.toFixed(2)),
      });
    }
    debtors[i].amount = Number((debtors[i].amount - pay).toFixed(2));
    creditors[j].amount = Number((creditors[j].amount - pay).toFixed(2));
    if (debtors[i].amount <= 0.005) i++;
    if (creditors[j].amount <= 0.005) j++;
  }

  return {
    grandTotal: Number(grandTotal.toFixed(2)),
    equalShare: Number(equalShare.toFixed(2)),
    transfers,
  };
}

// 8. Reading Pace Planner
export function planReadingSchedule(
  totalPages: number,
  pagesRead: number,
  daysLeft: number,
  minutesPerPage = 1.8
) {
  if (totalPages <= 0 || pagesRead < 0 || daysLeft <= 0) {
    throw new Error("Total pages and days remaining must be greater than zero.");
  }
  const remaining = Math.max(0, totalPages - pagesRead);
  const pagesPerDay = remaining / daysLeft;
  const minutesPerDay = pagesPerDay * minutesPerPage;
  return {
    remainingPages: remaining,
    progressPercent: Math.min(100, Math.round((pagesRead / totalPages) * 100)),
    pagesPerDay: Number(pagesPerDay.toFixed(1)),
    minutesPerDay: Math.round(minutesPerDay),
  };
}

// 9. GPA Calculator
const GRADE_POINTS: Record<string, number> = {
  "A+": 4.0,
  A: 4.0,
  "A-": 3.7,
  "B+": 3.3,
  B: 3.0,
  "B-": 2.7,
  "C+": 2.3,
  C: 2.0,
  "C-": 1.7,
  "D+": 1.3,
  D: 1.0,
  F: 0.0,
};

export function calculateGpaFromLines(linesInput: string) {
  const rows = linesInput
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (rows.length === 0)
    throw new Error("Enter courses as 'Grade, Credits' (for example 'A-, 3').");
  let totalQuality = 0;
  let totalCredits = 0;
  for (const row of rows) {
    const parts = row.split(/[,:\s]+/).filter(Boolean);
    if (parts.length < 2) throw new Error(`Expected 'Grade, Credits' on line "${row}".`);
    const gradeRaw = parts[0].toUpperCase();
    const credits = Number(parts[1]);
    if (!Number.isFinite(credits) || credits <= 0) throw new Error(`Invalid credits on "${row}".`);
    const pts = gradeRaw in GRADE_POINTS ? GRADE_POINTS[gradeRaw] : Number(gradeRaw);
    if (!Number.isFinite(pts) || pts < 0 || pts > 4.5)
      throw new Error(`Unknown grade "${parts[0]}".`);
    totalQuality += pts * credits;
    totalCredits += credits;
  }
  return {
    gpa: Number((totalQuality / totalCredits).toFixed(3)),
    totalCredits,
    courseCount: rows.length,
  };
}

// 10. Sleep Cycle Calculator
export function suggestSleepCycles(
  timeHhMm: string,
  mode: "wake-at" | "sleep-at",
  latencyMins = 15
) {
  const m = timeHhMm.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) throw new Error("Enter a valid time in 24-hour HH:MM format.");
  const baseMins = Number(m[1]) * 60 + Number(m[2]);
  const fmt = (mins: number) => {
    const wrapped = ((mins % 1440) + 1440) % 1440;
    const h = Math.floor(wrapped / 60);
    const min = wrapped % 60;
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    return `${h12}:${String(min).padStart(2, "0")} ${ampm}`;
  };
  return [4, 5, 6].map((cycles) => {
    const totalSleepMins = cycles * 90;
    const targetMins =
      mode === "wake-at"
        ? baseMins - totalSleepMins - latencyMins
        : baseMins + totalSleepMins + latencyMins;
    return {
      cycles,
      hours: cycles * 1.5,
      suggestedTime: fmt(targetMins),
    };
  });
}

// 11. Recipe Scaler
const UNICODE_FRACS: Record<string, string> = {
  "½": "1/2",
  "⅓": "1/3",
  "⅔": "2/3",
  "¼": "1/4",
  "¾": "3/4",
  "⅛": "1/8",
};

function parseNumOrFrac(tok: string): number | null {
  const normalized = tok.replace(/[½⅓⅔¼¾⅛]/g, (c) => UNICODE_FRACS[c] ?? c);
  const mFrac = normalized.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mFrac) return Number(mFrac[1]) + Number(mFrac[2]) / Number(mFrac[3]);
  const sFrac = normalized.match(/^(\d+)\/(\d+)$/);
  if (sFrac) return Number(sFrac[1]) / Number(sFrac[2]);
  if (/^\d+(?:\.\d+)?$/.test(normalized)) return Number(normalized);
  return null;
}

export function scaleRecipeText(recipeText: string, factor: number): string {
  if (!recipeText.trim()) throw new Error("Paste recipe ingredients to scale.");
  if (!Number.isFinite(factor) || factor <= 0)
    throw new Error("Scale multiplier must be greater than zero.");
  return recipeText
    .split(/\r?\n/)
    .map((line) =>
      line.replace(
        /^(\s*)(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|[½⅓⅔¼¾⅛])(\b|\s|$)/,
        (_, lead, qty, tail) => {
          const val = parseNumOrFrac(qty);
          if (val === null) return `${lead}${qty}${tail}`;
          const scaled = Number((val * factor).toFixed(2)).toString();
          return `${lead}${scaled}${tail}`;
        }
      )
    )
    .join("\n");
}

// 12. Size Chart Data
export const SHOE_SIZE_CHART = [
  { cm: "23.5", usWomen: "6.5", usMen: "5", uk: "4.5", eu: "37.5" },
  { cm: "24.5", usWomen: "7.5", usMen: "6", uk: "5.5", eu: "38.5" },
  { cm: "25.5", usWomen: "8.5", usMen: "7.5", uk: "6.5", eu: "40" },
  { cm: "26.5", usWomen: "10", usMen: "8.5", uk: "7.5", eu: "42" },
  { cm: "27.5", usWomen: "11", usMen: "9.5", uk: "8.5", eu: "43" },
  { cm: "28.5", usWomen: "12", usMen: "10.5", uk: "9.5", eu: "44.5" },
  { cm: "29.5", usWomen: "13", usMen: "11.5", uk: "10.5", eu: "45.5" },
];

// 13. Secret Scanner & SRI Hash Generator
const SECRET_RULES: Array<{ label: string; regex: RegExp }> = [
  { label: "AWS Access Key ID", regex: /\bAKIA[0-9A-Z]{16}\b/g },
  { label: "GitHub Token", regex: /\b(?:ghp|gho|ghu|ghs)_[A-Za-z0-9]{24,}\b/g },
  { label: "Private Key PEM Header", regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { label: "Slack Token", regex: /\bxox[baprs]-[A-Za-z0-9-]{12,}\b/g },
  {
    label: "Inline Secret / Password Assignment",
    regex: /(?:api_?key|secret_?key|password|token)\s*[:=]\s*["'][A-Za-z0-9_+/=-]{12,}["']/gi,
  },
];

export function scanTextForSecrets(input: string) {
  if (!input.trim()) throw new Error("Paste code, .env lines, or logs to scan.");
  const findings: Array<{ rule: string; line: number; preview: string }> = [];
  const lines = input.split(/\r?\n/);
  lines.forEach((lineText, idx) => {
    for (const rule of SECRET_RULES) {
      const m = lineText.match(rule.regex);
      if (m) {
        findings.push({
          rule: rule.label,
          line: idx + 1,
          preview: m[0].slice(0, 6) + "…" + m[0].slice(-3),
        });
      }
    }
  });
  return {
    lineCount: lines.length,
    findings,
    clean: findings.length === 0,
  };
}

export async function computeSriHashes(bytes: Uint8Array) {
  if (bytes.byteLength === 0) throw new Error("Provide asset bytes or code text first.");
  const fmt = async (alg: "SHA-256" | "SHA-384" | "SHA-512") => {
    const buf = new Uint8Array(await crypto.subtle.digest(alg, Uint8Array.from(bytes)));
    const b64 = btoa(String.fromCharCode(...buf));
    return `${alg.toLowerCase().replace("-", "")}-${b64}`;
  };
  const [sha256, sha384, sha512] = await Promise.all([
    fmt("SHA-256"),
    fmt("SHA-384"),
    fmt("SHA-512"),
  ]);
  return {
    sha256,
    sha384,
    sha512,
    htmlTag: `<script src="app.js" integrity="${sha384}" crossorigin="anonymous"></script>`,
  };
}

// 14. Binary File Splitter / Joiner ZIP
export async function splitFileIntoChunksZip(
  bytes: Uint8Array,
  filename: string,
  chunkSizeKb: number
): Promise<{ zipBytes: Uint8Array; partCount: number }> {
  if (bytes.byteLength === 0) throw new Error("That file is empty.");
  const chunkBytes = Math.max(1024, Math.round(chunkSizeKb * 1024));
  const parts: Array<{ name: string; bytes: Uint8Array }> = [];
  let idx = 1;
  for (let offset = 0; offset < bytes.byteLength; offset += chunkBytes) {
    parts.push({
      name: `${filename}.part${String(idx++).padStart(3, "0")}`,
      bytes: bytes.subarray(offset, Math.min(bytes.byteLength, offset + chunkBytes)),
    });
  }
  const zipBytes = await createZipArchive(parts, "store");
  return { zipBytes, partCount: parts.length };
}

export async function rejoinChunksFromZip(zipBytes: Uint8Array): Promise<Uint8Array> {
  const entries = await extractZipArchive(zipBytes);
  const parts = entries
    .filter((e) => !e.name.endsWith("/"))
    .sort((a, b) => a.name.localeCompare(b.name));
  if (parts.length === 0) throw new Error("No chunk parts found in archive.");
  const total = parts.reduce((acc, p) => acc + p.bytes.byteLength, 0);
  const out = new Uint8Array(total);
  let ptr = 0;
  for (const p of parts) {
    out.set(p.bytes, ptr);
    ptr += p.bytes.byteLength;
  }
  return out;
}

// 15. Poster Tiler + CSS Grid + Weekly Timesheet + Meeting Agenda + Interview STAR + Readability + Flashcards
export function computePosterTiles(width: number, height: number, cols: number, rows: number) {
  if (width <= 0 || height <= 0 || cols < 1 || rows < 1) {
    throw new Error("Dimensions and grid counts must be positive.");
  }
  const tileW = Math.ceil(width / cols);
  const tileH = Math.ceil(height / rows);
  const rects: Array<{ row: number; col: number; x: number; y: number; w: number; h: number }> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      rects.push({
        row: r + 1,
        col: c + 1,
        x: c * tileW,
        y: r * tileH,
        w: Math.min(tileW, width - c * tileW),
        h: Math.min(tileH, height - r * tileH),
      });
    }
  }
  return rects;
}

export function buildCssGridCode(cols: number, rows: number, gapPx: number) {
  const c = Math.max(1, Math.min(12, Math.round(cols)));
  const r = Math.max(1, Math.min(12, Math.round(rows)));
  const g = Math.max(0, Math.round(gapPx));
  return [
    `.grid-layout {`,
    `  display: grid;`,
    `  grid-template-columns: repeat(${c}, minmax(0, 1fr));`,
    `  grid-template-rows: repeat(${r}, auto);`,
    `  gap: ${g}px;`,
    `}`,
  ].join("\n");
}

export function calculateWeeklyTimesheet(
  dailyHours: number[],
  hourlyRate: number,
  overtimeThreshold = 40
) {
  if (dailyHours.some((h) => h < 0 || h > 24) || hourlyRate < 0) {
    throw new Error("Daily hours must be 0–24 and hourly rate non-negative.");
  }
  const totalHours = Number(dailyHours.reduce((a, b) => a + b, 0).toFixed(2));
  const regularHours = Math.min(totalHours, overtimeThreshold);
  const overtimeHours = Math.max(0, Number((totalHours - overtimeThreshold).toFixed(2)));
  const totalPay = Number(((regularHours + overtimeHours * 1.5) * hourlyRate).toFixed(2));
  return { totalHours, regularHours, overtimeHours, totalPay };
}

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

export function analyzeReadability(text: string) {
  if (!text.trim()) throw new Error("Paste text or upload a file to analyze readability.");
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const words = text.match(/[A-Za-z0-9']+/g) ?? [];
  if (words.length === 0) throw new Error("No readable words found.");
  const sentenceCount = Math.max(1, sentences.length);
  const syllables = words.reduce((acc, w) => acc + countSyllables(w), 0);
  const wps = words.length / sentenceCount;
  const spw = syllables / words.length;
  const fleschEase = Number((206.835 - 1.015 * wps - 84.6 * spw).toFixed(1));
  const fkGrade = Number(Math.max(0, 0.39 * wps + 11.8 * spw - 15.59).toFixed(1));
  const complexWords = words.filter((w) => countSyllables(w) >= 3);
  return {
    wordCount: words.length,
    sentenceCount,
    avgWordsPerSentence: Number(wps.toFixed(1)),
    fleschEase,
    fkGrade,
    complexWordCount: complexWords.length,
  };
}

export function parseFlashcards(raw: string): Array<{ front: string; back: string }> {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) throw new Error("Enter 'Question | Answer' or 'Front, Back' rows.");
  return lines.map((line) => {
    const sep = line.includes("|") ? "|" : line.includes("\t") ? "\t" : ",";
    const idx = line.indexOf(sep);
    if (idx < 1) return { front: line, back: "(Add back text after '|' or ',')" };
    return {
      front: line.slice(0, idx).trim(),
      back: line.slice(idx + 1).trim(),
    };
  });
}
