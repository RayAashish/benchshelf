import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate a structured quote generator locally and save a clean PDF.",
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
      toolId="quote"
      title="Quote Generator"
      description="Write a clear customer price quote with optional discount, tax, and valid-until date."
    />
  );
}

export const tool: Tool = {
  id: "quote",
  name: "Quote Generator",
  category: "business",
  description:
    "Write a clear customer price quote with optional discount, tax, and valid-until date.",
  status: "ready",
  keywords: ["quote", "estimate", "proposal", "pricing"],
  guide: GUIDE,
  component: Component,
};
