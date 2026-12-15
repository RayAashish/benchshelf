import DOMPurify from "dompurify";
import { marked } from "marked";
import { analyzeText, sortLines, uniqueLines } from "./textLines";

export function cleanTextWhitespace(
  input: string,
  mode: "remove-empty-lines" | "collapse-spaces" | "trim-lines" | "full-clean"
): string {
  if (!input.length) throw new Error("Please enter some text first.");
  const lines = input.split(/\r?\n/);
  switch (mode) {
    case "remove-empty-lines":
      return lines.filter((l) => l.trim().length > 0).join("\n");
    case "collapse-spaces":
      return lines.map((l) => l.replace(/[ \t]{2,}/g, " ")).join("\n");
    case "trim-lines":
      return lines.map((l) => l.trim()).join("\n");
    case "full-clean":
      return lines
        .map((l) => l.trim().replace(/[ \t]{2,}/g, " "))
        .filter((l) => l.length > 0)
        .join("\n");
  }
}

export function transformLines(input: string, mode: "reverse" | "shuffle" | "number"): string {
  if (!input.trim()) throw new Error("Please enter at least one line of text.");
  const lines = input.split(/\r?\n/);
  if (mode === "reverse") return [...lines].reverse().join("\n");
  if (mode === "number") return lines.map((l, idx) => `${idx + 1}. ${l}`).join("\n");

  const copy = [...lines];
  const rand = (max: number) => {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % max;
  };
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = rand(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.join("\n");
}

export function findAndReplaceText(
  input: string,
  findText: string,
  replaceText: string,
  options: { useRegex?: boolean; ignoreCase?: boolean } = {}
): { output: string; replacements: number } {
  if (!input) throw new Error("Please enter text to search in.");
  if (!findText) throw new Error("Please enter text or a pattern to find.");

  let regex: RegExp;
  const flags = options.ignoreCase ? "gi" : "g";
  try {
    const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    regex = new RegExp(options.useRegex ? findText : escaped, flags);
  } catch (err) {
    throw new Error(`Invalid pattern: ${err instanceof Error ? err.message : "check regex"}`);
  }

  let replacements = 0;
  const output = input.replace(regex, () => {
    replacements += 1;
    return replaceText;
  });
  return { output, replacements };
}

export function findDuplicateWords(input: string): string {
  if (!input.trim()) throw new Error("Please enter text to check.");
  const words = input.toLowerCase().match(/[a-z0-9']+/g) ?? [];
  const counts = new Map<string, number>();
  for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
  const dupes = Array.from(counts.entries())
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1]);
  if (dupes.length === 0) return "No repeated words found.";
  return dupes.map(([w, n]) => `${w}: ${n} times`).join("\n");
}

export function findRepeatedPhrases(input: string, phraseLength = 2): string {
  if (!input.trim()) throw new Error("Please enter text to analyze.");
  const words = input.toLowerCase().match(/[a-z0-9']+/g) ?? [];
  const k = Math.max(2, Math.min(5, Math.round(phraseLength)));
  const counts = new Map<string, number>();
  for (let i = 0; i <= words.length - k; i += 1) {
    const gram = words.slice(i, i + k).join(" ");
    counts.set(gram, (counts.get(gram) ?? 0) + 1);
  }
  const hits = Array.from(counts.entries())
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1]);
  if (hits.length === 0) return `No repeated ${k}-word phrases found.`;
  return hits.map(([p, n]) => `"${p}" (${n} times)`).join("\n");
}

export function extractTextPattern(
  input: string,
  kind: "emails" | "urls" | "hashtags" | "mentions" | "numbers" | "phones"
): { matches: string[]; output: string } {
  if (!input.trim()) throw new Error("Please enter text to extract from.");
  let re: RegExp;
  switch (kind) {
    case "emails":
      re = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
      break;
    case "urls":
      re = /https?:\/\/[^\s<>"'`)]+/gi;
      break;
    case "hashtags":
      re = /#[a-zA-Z0-9_]+/g;
      break;
    case "mentions":
      re = /@[a-zA-Z0-9_.]+/g;
      break;
    case "numbers":
      re = /-?\d+(?:\.\d+)?/g;
      break;
    case "phones":
      re = /(?:\+?\d[\d\s\-()]{6,}\d)/g;
      break;
  }
  const raw = input.match(re) ?? [];
  const unique = Array.from(new Set(raw.map((s) => s.trim())));
  return {
    matches: unique,
    output: unique.length > 0 ? unique.join("\n") : `No ${kind} found.`,
  };
}

export function redactSensitiveText(input: string): { output: string; redactedCount: number } {
  if (!input.trim()) throw new Error("Please enter text to redact.");
  let count = 0;
  const output = input
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, () => {
      count += 1;
      return "[REDACTED EMAIL]";
    })
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, () => {
      count += 1;
      return "[REDACTED IP]";
    })
    .replace(/(?:\+?\d[\d\s-]{7,}\d)/g, () => {
      count += 1;
      return "[REDACTED NUMBER]";
    });
  return { output, redactedCount: count };
}

export function convertSmartQuotes(input: string, direction: "to-curly" | "to-straight"): string {
  if (!input) throw new Error("Please enter text first.");
  if (direction === "to-straight") {
    return input
      .replaceAll("\u201c", '"')
      .replaceAll("\u201d", '"')
      .replaceAll("\u2018", "'")
      .replaceAll("\u2019", "'")
      .replaceAll("\u2014", "--");
  }
  return input
    .replace(/(^|[-\u2014\s([[])"/g, "$1\u201c")
    .replaceAll('"', "\u201d")
    .replace(/(^|[-\u2014\s([[])'/g, "$1\u2018")
    .replaceAll("'", "\u2019")
    .replaceAll("--", "\u2014");
}

// ---- Unicode Text Stylers ----

function mapOffset(ch: string, upperBase: number, lowerBase: number, digitBase?: number): string {
  const c = ch.charCodeAt(0);
  if (c >= 65 && c <= 90) return String.fromCodePoint(upperBase + (c - 65));
  if (c >= 97 && c <= 122) return String.fromCodePoint(lowerBase + (c - 97));
  if (digitBase && c >= 48 && c <= 57) return String.fromCodePoint(digitBase + (c - 48));
  return ch;
}

const SMALL_CAPS = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
const UPSIDE_DOWN: Record<string, string> = {
  a: "ɐ",
  b: "q",
  c: "ɔ",
  d: "p",
  e: "ǝ",
  f: "ɟ",
  g: "ƃ",
  h: "ɥ",
  i: "ᴉ",
  j: "ɾ",
  k: "ʞ",
  l: "l",
  m: "ɯ",
  n: "u",
  o: "o",
  p: "d",
  q: "b",
  r: "ɹ",
  s: "s",
  t: "ʇ",
  u: "n",
  v: "ʌ",
  w: "ʍ",
  x: "x",
  y: "ʎ",
  z: "z",
  "!": "¡",
  "?": "¿",
  ".": "˙",
  ",": "'",
  "(": ")",
  ")": "(",
};

export type TextStyleMode =
  | "bold"
  | "italic"
  | "cursive"
  | "bubble"
  | "small-caps"
  | "strikethrough"
  | "upside-down"
  | "plain";

export function styleUnicodeText(input: string, mode: TextStyleMode): string {
  if (!input.trim()) throw new Error("Please enter some text first.");
  if (mode === "plain") {
    return input.normalize("NFKC").replace(/[\u0300-\u036f]/g, "");
  }
  if (mode === "strikethrough") {
    return Array.from(input)
      .map((ch) => (ch === "\n" ? ch : `${ch}\u0336`))
      .join("");
  }
  if (mode === "upside-down") {
    return Array.from(input.toLowerCase())
      .reverse()
      .map((ch) => UPSIDE_DOWN[ch] ?? ch)
      .join("");
  }
  if (mode === "small-caps") {
    return Array.from(input)
      .map((ch) => {
        const idx = ch.toLowerCase().charCodeAt(0) - 97;
        return idx >= 0 && idx < 26 && ch === ch.toLowerCase() ? SMALL_CAPS[idx] : ch;
      })
      .join("");
  }
  if (mode === "bubble") {
    return Array.from(input)
      .map((ch) => mapOffset(ch, 0x24b6, 0x24d0, 0x2460 - 1))
      .join("");
  }
  if (mode === "bold") {
    return Array.from(input)
      .map((ch) => mapOffset(ch, 0x1d400, 0x1d41a, 0x1d7ce))
      .join("");
  }
  if (mode === "italic") {
    return Array.from(input)
      .map((ch) => (ch === "h" ? "ℎ" : mapOffset(ch, 0x1d434, 0x1d44e)))
      .join("");
  }
  return Array.from(input)
    .map((ch) => mapOffset(ch, 0x1d4d0, 0x1d4ea))
    .join("");
}

// ---- Markdown & HTML Conversions ----

export function markdownToCleanHtml(md: string): { html: string; fullHtml: string } {
  if (!md.trim()) throw new Error("Please enter some Markdown first.");
  const raw = marked.parse(md, { async: false }) as string;
  const html = typeof window !== "undefined" ? DOMPurify.sanitize(raw) : raw;
  return { html, fullHtml: html };
}

export function htmlToMarkdown(html: string): string {
  if (!html.trim()) throw new Error("Please enter or paste HTML first.");
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(
      /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi,
      (_, lvl, inner) => `\n${"#".repeat(Number(lvl))} ${inner.trim()}\n`
    )
    .replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, "**$2**")
    .replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, "*$2*")
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, "`$1`")
    .replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, "[$2]($1)")
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "- $1\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function stripHtmlTags(html: string): string {
  if (!html.trim()) throw new Error("Please enter some HTML first.");
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/[ \t]+/g, " ")
    .trim();
}

export function formatMarkdown(md: string): string {
  if (!md.trim()) throw new Error("Please enter Markdown first.");
  return md
    .split(/\r?\n/)
    .map((line) => line.replace(/^(#{1,6})([^\s#])/, "$1 $2").trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function extractMarkdownToc(md: string): string {
  if (!md.trim()) throw new Error("Please enter Markdown headings first.");
  const items: string[] = [];
  for (const line of md.split(/\r?\n/)) {
    const m = line.match(/^(#{1,6})\s+(.+)$/);
    if (!m) continue;
    const depth = m[1].length;
    const text = m[2].trim();
    const slug = text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
    items.push(`${"  ".repeat(depth - 1)}- [${text}](#${slug})`);
  }
  return items.length > 0 ? items.join("\n") : "No Markdown headings (# Title) found.";
}

export function extractMarkdownLinks(md: string): string {
  if (!md.trim()) throw new Error("Please enter Markdown text first.");
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(md)) !== null) {
    out.push(`${m[1]} -> ${m[2]}`);
  }
  return out.length > 0 ? out.join("\n") : "No Markdown [label](url) links found.";
}

const LOREM_SENTENCES = [
  "Local-first desktop tools keep sensitive documents completely private on your computer.",
  "Clear typography and predictable controls make everyday file tasks fast and calm.",
  "Structured layouts help readers scan headings, lists, and action buttons effortlessly.",
  "Simple presets avoid technical clutter while keeping advanced knobs tucked away cleanly.",
  "Deterministic unit tests and strict offline checks guard quality across every release.",
];

export function generateLoremIpsum(unit: "paragraphs" | "sentences" | "words", count = 3): string {
  const n = Math.max(1, Math.min(200, Math.round(count)));
  if (unit === "sentences") {
    return Array.from({ length: n }, (_, i) => LOREM_SENTENCES[i % LOREM_SENTENCES.length]).join(
      " "
    );
  }
  if (unit === "paragraphs") {
    return Array.from({ length: n }, (_, p) =>
      Array.from({ length: 3 }, (__, j) => LOREM_SENTENCES[(p + j) % LOREM_SENTENCES.length]).join(
        " "
      )
    ).join("\n\n");
  }
  const bag = LOREM_SENTENCES.join(" ").split(/\s+/);
  return Array.from({ length: n }, (_, i) => bag[i % bag.length]).join(" ");
}

export { analyzeText, sortLines, uniqueLines };
