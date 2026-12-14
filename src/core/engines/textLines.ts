export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingTimeLabel: string;
}

export function analyzeText(input: string): TextStats {
  const trimmed = input.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const characters = input.length;
  const charactersNoSpaces = input.replace(/\s/g, "").length;
  const sentences = trimmed
    ? trimmed
        .split(/[.!?]+/)
        .map((s) => s.trim())
        .filter(Boolean).length
    : 0;
  const paragraphs = trimmed
    ? trimmed
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean).length
    : 0;
  const lines = input === "" ? 0 : input.split(/\r?\n/).length;

  const minutes = Math.ceil(words / 200);
  const readingTimeLabel =
    words === 0 ? "0 min read" : minutes <= 1 ? "Less than 1 min read" : `${minutes} min read`;

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    lines,
    readingTimeLabel,
  };
}

export type SortMode = "az" | "za" | "numeric" | "length";

export function sortLines(
  input: string,
  mode: SortMode,
  options: { ignoreCase?: boolean; removeEmpty?: boolean } = {}
): { output: string; lineCount: number } {
  if (!input.trim()) {
    throw new Error("Please enter at least one line of text.");
  }
  const ignoreCase = options.ignoreCase ?? true;
  let lines = input.split(/\r?\n/);
  if (options.removeEmpty) {
    lines = lines.filter((line) => line.trim().length > 0);
  }

  const cmpStr = (a: string, b: string) => {
    const left = ignoreCase ? a.toLowerCase() : a;
    const right = ignoreCase ? b.toLowerCase() : b;
    return left.localeCompare(right);
  };

  const sorted = [...lines].sort((a, b) => {
    switch (mode) {
      case "az":
        return cmpStr(a, b);
      case "za":
        return cmpStr(b, a);
      case "numeric": {
        const na = parseFloat(a);
        const nb = parseFloat(b);
        if (!Number.isNaN(na) && !Number.isNaN(nb)) {
          return na - nb;
        }
        return cmpStr(a, b);
      }
      case "length":
        return a.length - b.length || cmpStr(a, b);
    }
  });

  return { output: sorted.join("\n"), lineCount: sorted.length };
}

export function uniqueLines(
  input: string,
  options: {
    ignoreCase?: boolean;
    trimLines?: boolean;
    removeEmpty?: boolean;
  } = {}
): { output: string; originalCount: number; uniqueCount: number; removedCount: number } {
  if (!input.trim()) {
    throw new Error("Please enter some lines of text first.");
  }

  const rawLines = input.split(/\r?\n/);
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of rawLines) {
    const line = options.trimLines ? raw.trim() : raw;
    if (options.removeEmpty && line.trim() === "") continue;
    const key = options.ignoreCase ? line.toLowerCase() : line;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(line);
    }
  }

  return {
    output: result.join("\n"),
    originalCount: rawLines.length,
    uniqueCount: result.length,
    removedCount: rawLines.length - result.length,
  };
}
