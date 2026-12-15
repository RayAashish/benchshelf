import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Create valid EAN-13 retail barcodes with automatic check-digit calculation.",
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
      toolId="ean-barcode"
      title="EAN-13 Barcode"
      description="Create valid EAN-13 retail barcodes with automatic check-digit calculation."
    />
  );
}

export const tool: Tool = {
  id: "ean-barcode",
  name: "EAN-13 Barcode",
  category: "utilities",
  description: "Create valid EAN-13 retail barcodes with automatic check-digit calculation.",
  status: "ready",

  keywords: ["ean13", "ean barcode", "retail barcode", "isbn"],
  guide: GUIDE,
  component: Component,
};
