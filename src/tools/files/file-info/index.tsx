import type { Tool } from "../../../core/types";
import { FilesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Inspect any file's real format, byte size, and SHA-256 fingerprint.",
  steps: [
    "Drop or pick any file.",
    "Click Analyze to compute format signature and SHA-256 hash.",
    "Save the report if needed.",
  ],
  tips: [
    "Great for verifying downloads against published SHA-256 checksums.",
    "Spots renamed files whose extension disagrees with file content.",
  ],
  goodToKnow: "Reads file bytes locally with zero upload.",
};

export function Component() {
  return (
    <FilesToolView
      toolId="file-info"
      title="File Inspector"
      description="Check exact byte size, detected format, extension match, and SHA-256 checksum locally."
      accepts={[]}
    />
  );
}

export const tool: Tool = {
  id: "file-info",
  name: "File Inspector",
  category: "files",
  description:
    "Check exact byte size, detected format, extension match, and SHA-256 checksum locally.",
  status: "ready",

  keywords: ["file info", "file properties", "sha256", "size", "magic bytes", "inspector"],
  guide: GUIDE,
  component: Component,
};
