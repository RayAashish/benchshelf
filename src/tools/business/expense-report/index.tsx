import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate a structured expense report locally and save a clean PDF.",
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
      toolId="expense-report"
      title="Expense Report"
      description="Total itemized travel or project expenses and save a clean PDF summary."
    />
  );
}

export const tool: Tool = {
  id: "expense-report",
  name: "Expense Report",
  category: "business",
  description: "Total itemized travel or project expenses and save a clean PDF summary.",
  status: "ready",
  keywords: ["expense report", "reimbursement", "expenses", "receipts"],
  guide: GUIDE,
  component: Component,
};
