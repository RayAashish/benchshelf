import type { Tool } from "../../../core/types";
import { FilesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Preview and apply consistent naming rules across many files safely.",
  steps: [
    "Drop your files or choose a folder.",
    "Set find/replace text, prefix, suffix, case, or numbering.",
    "Click Build renamed ZIP to download clean copies without overwriting originals.",
  ],
  tips: [
    "Check the live before/after list before exporting.",
    "Automatic collision numbering ensures two files never clobber each other.",
  ],
  goodToKnow: "Creates renamed copies inside a ZIP archive so originals remain untouched.",
};

export function Component() {
  return (
    <FilesToolView
      toolId="batch-rename"
      title="Batch Rename"
      description="Rename many files at once with live preview rules, prefixes, case cleanup, and ZIP export."
      accepts={[]}
    />
  );
}

export const tool: Tool = {
  id: "batch-rename",
  name: "Batch Rename",
  category: "files",
  description:
    "Rename many files at once with live preview rules, prefixes, case cleanup, and ZIP export.",
  status: "ready",

  keywords: ["batch rename", "bulk rename", "rename files", "numbering", "find replace filename"],
  guide: GUIDE,
  component: Component,
};
