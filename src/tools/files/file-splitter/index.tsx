import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Divide any large file into smaller uniform binary chunks cleanly.",
  steps: [
    "Choose the file to split.",
    "Enter chunk size in KB (512 KB = half a megabyte).",
    "Click Run locally to save all numbered parts inside one ZIP.",
  ],
  tips: [
    "Extract and concatenate part001, part002, ... in order to restore the exact original file.",
    "Your original file remains completely untouched.",
  ],
  goodToKnow: "Chunks are generated in local memory with store compression.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="file-splitter"
      title="File Splitter"
      description="Split large local files into fixed-KB .part chunks inside one portable ZIP archive."
    />
  );
}

export const tool: Tool = {
  id: "file-splitter",
  name: "File Splitter",
  category: "files",
  description:
    "Split large local files into fixed-KB .part chunks inside one portable ZIP archive.",
  status: "ready",

  keywords: ["file splitter", "split large file", "chunk file", "parts zip"],
  guide: GUIDE,
  component: Component,
};
