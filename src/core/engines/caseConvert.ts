export type CaseMode = "sentence" | "lower" | "upper" | "title" | "camel" | "snake" | "kebab";

const SMALL_TITLE_WORDS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "but",
  "by",
  "for",
  "in",
  "nor",
  "of",
  "on",
  "or",
  "so",
  "the",
  "to",
  "up",
  "yet",
]);

function splitWords(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_\-./]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Converts text between common prose and identifier cases.
 */
export function convertCase(input: string, mode: CaseMode): string {
  if (!input.trim()) {
    throw new Error("Please enter some text first.");
  }

  switch (mode) {
    case "lower":
      return input.toLowerCase();
    case "upper":
      return input.toUpperCase();
    case "sentence":
      return input
        .toLowerCase()
        .replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (match) => match.toUpperCase());
    case "title": {
      const words = input.split(/(\s+)/);
      let wordIndex = 0;
      const totalWords = words.filter((w) => !/^\s+$/.test(w) && w.length > 0).length;
      return words
        .map((token) => {
          if (!token || /^\s+$/.test(token)) return token;
          const lower = token.toLowerCase();
          const isEdge = wordIndex === 0 || wordIndex === totalWords - 1;
          wordIndex++;
          if (!isEdge && SMALL_TITLE_WORDS.has(lower)) {
            return lower;
          }
          return lower.charAt(0).toUpperCase() + lower.slice(1);
        })
        .join("");
    }
    case "camel": {
      const words = splitWords(input).map((w) => w.toLowerCase());
      return words
        .map((w, idx) => (idx === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)))
        .join("");
    }
    case "snake":
      return splitWords(input)
        .map((w) => w.toLowerCase())
        .join("_");
    case "kebab":
      return splitWords(input)
        .map((w) => w.toLowerCase())
        .join("-");
  }
}
