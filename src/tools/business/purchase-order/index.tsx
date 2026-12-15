import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate a structured purchase order generator locally and save a clean PDF.",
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
      toolId="purchase-order"
      title="Purchase Order Generator"
      description="Build a numbered purchase order for vendors and save a printable PDF."
    />
  );
}

export const tool: Tool = {
  id: "purchase-order",
  name: "Purchase Order Generator",
  category: "business",
  description: "Build a numbered purchase order for vendors and save a printable PDF.",
  status: "ready",
  keywords: ["purchase order", "po", "vendor order", "procurement"],
  guide: GUIDE,
  component: Component,
};
