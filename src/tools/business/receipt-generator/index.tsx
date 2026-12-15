import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate a structured receipt generator locally and save a clean PDF.",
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
      toolId="receipt-generator"
      title="Receipt Generator"
      description="Generate a clean payment receipt for clients or customers and export PDF."
    />
  );
}

export const tool: Tool = {
  id: "receipt-generator",
  name: "Receipt Generator",
  category: "business",
  description: "Generate a clean payment receipt for clients or customers and export PDF.",
  status: "ready",
  keywords: ["receipt", "payment receipt", "proof of payment"],
  guide: GUIDE,
  component: Component,
};
