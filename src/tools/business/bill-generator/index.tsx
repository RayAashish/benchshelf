import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate a structured simple bill generator locally and save a clean PDF.",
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
      toolId="bill-generator"
      title="Simple Bill Generator"
      description="Create a clean itemized bill offline with tax, discounts, and printable PDF export."
    />
  );
}

export const tool: Tool = {
  id: "bill-generator",
  name: "Simple Bill Generator",
  category: "business",
  description:
    "Create a clean itemized bill offline with tax, discounts, and printable PDF export.",
  status: "ready",
  keywords: ["bill", "invoice", "customer bill", "pdf bill"],
  guide: GUIDE,
  component: Component,
};
