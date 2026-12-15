import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate valid 12-digit UPC-A product barcodes with automatic check digits.",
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
      toolId="upc-barcode"
      title="UPC-A Barcode"
      description="Generate valid 12-digit UPC-A product barcodes with automatic check digits."
    />
  );
}

export const tool: Tool = {
  id: "upc-barcode",
  name: "UPC-A Barcode",
  category: "utilities",
  description: "Generate valid 12-digit UPC-A product barcodes with automatic check digits.",
  status: "ready",

  keywords: ["upc", "upc-a", "retail barcode", "sku"],
  guide: GUIDE,
  component: Component,
};
