import type { Tool } from "../../../core/types";
import { FilesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Spot duplicate copies inside a folder or file batch by cryptographic SHA-256 hash.",
  steps: [
    "Drop multiple files or click Choose a folder…",
    "Click Analyze to group identical copies and calculate wasted bytes.",
    "Save the plain-text cleanup list.",
  ],
  tips: [
    "Comparison matches exact file content, even if filenames differ.",
    "This tool reports duplicates safely without deleting anything automatically.",
  ],
  goodToKnow: "All hashing runs on your computer.",
};

export function Component() {
  return (
    <FilesToolView
      toolId="duplicate-files"
      title="Duplicate File Finder"
      description="Scan multiple files or a folder locally to group exact byte-identical duplicates."
      accepts={[]}
    />
  );
}

export const tool: Tool = {
  id: "duplicate-files",
  name: "Duplicate File Finder",
  category: "files",
  description: "Scan multiple files or a folder locally to group exact byte-identical duplicates.",
  status: "ready",

  keywords: ["duplicate files", "deduplicate", "find duplicates", "folder cleanup", "sha256"],
  guide: GUIDE,
  component: Component,
};
