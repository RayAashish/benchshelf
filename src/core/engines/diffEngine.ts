import { diffLines, diffWords } from "diff";

export interface DiffSegment {
  type: "added" | "removed" | "unchanged";
  value: string;
}

export interface DiffSummary {
  segments: DiffSegment[];
  addedCount: number;
  removedCount: number;
  identical: boolean;
}

export function computeTextDiff(
  original: string,
  modified: string,
  mode: "lines" | "words" = "lines"
): DiffSummary {
  const changes = mode === "words" ? diffWords(original, modified) : diffLines(original, modified);

  let addedCount = 0;
  let removedCount = 0;

  const segments: DiffSegment[] = changes.map((part) => {
    if (part.added) {
      addedCount += part.count ?? 1;
      return { type: "added", value: part.value };
    }
    if (part.removed) {
      removedCount += part.count ?? 1;
      return { type: "removed", value: part.value };
    }
    return { type: "unchanged", value: part.value };
  });

  return {
    segments,
    addedCount,
    removedCount,
    identical: addedCount === 0 && removedCount === 0,
  };
}
