import type { Tool } from "../../../core/types";
import { FilesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Inspect binary magic numbers to verify what a file actually is.",
  steps: [
    "Choose any mystery or renamed file.",
    "Click Analyze to compare its binary header against its extension.",
    "View detected MIME type and match warning.",
  ],
  tips: [
    "Useful when a file arrives with a missing or wrong extension.",
    "Handles images, PDFs, archives, media containers, fonts, and plain text.",
  ],
  goodToKnow: "Signature inspection runs locally on header bytes.",
};

export function Component() {
  return (
    <FilesToolView
      toolId="file-type-detector"
      title="File Type Detector"
      description="Identify the true format of a file from its binary signature even if renamed."
      accepts={[]}
    />
  );
}

export const tool: Tool = {
  id: "file-type-detector",
  name: "File Type Detector",
  category: "files",
  description: "Identify the true format of a file from its binary signature even if renamed.",
  status: "ready",

  keywords: ["file type", "magic bytes", "mime", "signature", "spoofed extension"],
  guide: GUIDE,
  component: Component,
};
