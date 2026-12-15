import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate a structured packing slip locally and save a clean PDF.",
  steps: [
    "Fill in document number, dates, and sender/recipient names.",
    "Add or edit line items and optional discount/tax percentages.",
    "Click Build printable PDF and save your document.",
  ],
  tips: [
    "Click + Add line for extra rows and × to delete unwanted rows.",
    "Everything generates directly into PDF with zero remote servers.",
  ],
  goodToKnow: "No invoice or customer details leave your computer.",
};

export function Component() {
  return (
    <BusinessToolView
      toolId="packing-slip"
      title="Packing Slip"
      description="Generate a price-free packing slip listing items and quantities for shipments."
    />
  );
}

export const tool: Tool = {
  id: "packing-slip",
  name: "Packing Slip",
  category: "business",
  description: "Generate a price-free packing slip listing items and quantities for shipments.",
  status: "ready",
  keywords: ["packing slip", "shipping", "order items", "warehouse"],
  guide: GUIDE,
  component: Component,
};
