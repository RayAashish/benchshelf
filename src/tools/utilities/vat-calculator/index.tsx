import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Add VAT/GST/sales tax to a net price or extract the pre-tax price from a gross total.",
  steps: [
    "Enter or adjust your numbers, dates, or units in step 1.",
    "Review the computed breakdown cards immediately below.",
    "Click Save result if you want a plain-text copy.",
  ],
  tips: [
    "Update any value to compare options side by side.",
    "Works smoothly offline with Wi-Fi turned off.",
  ],
  goodToKnow:
    "Uses standard deterministic formulas on your computer; zero external rate feeds or telemetry.",
};

export function Component() {
  return (
    <UtilitiesToolView
      toolId="vat-calculator"
      title="VAT / GST / Sales Tax"
      description="Add VAT/GST/sales tax to a net price or extract the pre-tax price from a gross total."
    />
  );
}

export const tool: Tool = {
  id: "vat-calculator",
  name: "VAT / GST / Sales Tax",
  category: "utilities",
  description:
    "Add VAT/GST/sales tax to a net price or extract the pre-tax price from a gross total.",
  status: "ready",
  keywords: ["vat", "gst", "sales tax", "tax calculator"],
  guide: GUIDE,
  component: Component,
};
