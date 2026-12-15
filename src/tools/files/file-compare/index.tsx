import type { Tool } from "../../../core/types";
import { FilesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Verify whether two files are identical or see where they first diverge.",
  steps: [
    "Choose File A and File B.",
    "Click Compare files to check SHA-256 hashes and first mismatch byte.",
    "Review inline text differences automatically when both are text files.",
  ],
  tips: [
    "Handy for checking backups against original archives.",
    "Zero file size limits for quick checksum comparison.",
  ],
  goodToKnow: "Runs locally on both selected files.",
};

export function Component() {
  return (
    <FilesToolView
      toolId="file-compare"
      title="File Compare"
      description="Compare two local files byte-for-byte with SHA-256 checksums and text diff preview."
      accepts={[]}
    />
  );
}

export const tool: Tool = {
  id: "file-compare",
  name: "File Compare",
  category: "files",
  description:
    "Compare two local files byte-for-byte with SHA-256 checksums and text diff preview.",
  status: "ready",

  keywords: ["file compare", "binary diff", "compare files", "checksum match"],
  guide: GUIDE,
  component: Component,
};
