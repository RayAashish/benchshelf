import type { Tool } from "../../../core/types";
import { FilesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Audit an entire folder's structure and file types in one click.",
  steps: [
    "Click Choose a folder… or drop a group of files.",
    "Click Analyze to generate the full folder inventory.",
    "Save the report as a .txt inventory.",
  ],
  tips: [
    "Folder selection is read-only; no files are moved or modified.",
    "Works completely offline even on large project folders.",
  ],
  goodToKnow: "Reads folder metadata locally in your browser/app sandbox.",
};

export function Component() {
  return (
    <FilesToolView
      toolId="folder-inspector"
      title="Folder Overview"
      description="Summarize file count, extension mix, empty files, and top items inside any folder."
      accepts={[]}
    />
  );
}

export const tool: Tool = {
  id: "folder-inspector",
  name: "Folder Overview",
  category: "files",
  description: "Summarize file count, extension mix, empty files, and top items inside any folder.",
  status: "ready",

  keywords: ["folder overview", "directory inspector", "file count", "folder summary"],
  guide: GUIDE,
  component: Component,
};
