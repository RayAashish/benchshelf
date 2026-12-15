import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate crisp Code 39 vector barcodes for labels, inventory, and tags.",
  steps: [
    "Enter or adjust your inputs in step 1.",
    "Review the live preview or run the action.",
    "Copy or save your result locally.",
  ],
  tips: ["Everything works with Wi-Fi turned off.", "Original files remain untouched."],
  goodToKnow: "All generation, decoding, timers, and randomness execute strictly on your computer.",
};

export function Component() {
  return (
    <UtilitiesInteractiveView
      toolId="barcode-generator"
      title="Barcode Generator"
      description="Generate crisp Code 39 vector barcodes for labels, inventory, and tags."
    />
  );
}

export const tool: Tool = {
  id: "barcode-generator",
  name: "Barcode Generator",
  category: "utilities",
  description: "Generate crisp Code 39 vector barcodes for labels, inventory, and tags.",
  status: "ready",

  keywords: ["barcode", "code39", "label", "sku"],
  guide: GUIDE,
  component: Component,
};
