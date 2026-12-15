import type { Tool } from "../../../core/types";
import { FilesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Quickly find what is taking up space in a folder or batch of files.",
  steps: [
    "Drop files or choose a local folder.",
    "Click Analyze to sort largest files and extension percentages.",
    "Export the breakdown report.",
  ],
  tips: [
    "Great for trimming email attachments or archive folders.",
    "Highlights 0-byte empty files automatically.",
  ],
  goodToKnow: "Nothing leaves your computer.",
};

export function Component() {
  return (
    <FilesToolView
      toolId="file-size-analyzer"
      title="File Size Analyzer"
      description="See largest files and storage breakdown by file type across a batch or folder."
      accepts={[]}
    />
  );
}

export const tool: Tool = {
  id: "file-size-analyzer",
  name: "File Size Analyzer",
  category: "files",
  description: "See largest files and storage breakdown by file type across a batch or folder.",
  status: "ready",

  keywords: ["file size", "disk usage", "folder size", "largest files", "extension breakdown"],
  guide: GUIDE,
  component: Component,
};
