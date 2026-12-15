import type { Tool } from "../../../core/types";
import { ExtraInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Identify any file format by binary signature and open matching local tools with the file preloaded.",
  steps: [
    "Drop or choose any file.",
    "Review the detected file type and recommended tools.",
    "Click a suggested action to jump straight in without picking the file again.",
  ],
  tips: [
    "Helpful when you receive a photo, archive, or document and are unsure which tool to use.",
    "Handles misnamed extensions safely.",
  ],
  goodToKnow: "Format inspection reads only local header bytes.",
};

export function Component() {
  return (
    <ExtraInteractiveView
      toolId="smart-file-converter"
      title="Smart File Converter"
      description="Drop any file to detect its true format and jump straight to the right local converter."
    />
  );
}

export const tool: Tool = {
  id: "smart-file-converter",
  name: "Smart File Converter",
  category: "utilities",
  description:
    "Drop any file to detect its true format and jump straight to the right local converter.",
  status: "ready",

  keywords: ["convert anything", "smart converter", "suggest tools", "what file is this"],
  guide: GUIDE,
  component: Component,
};
