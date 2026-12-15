import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate a structured timesheet to invoice locally and save a clean PDF.",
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
      toolId="invoice-hours"
      title="Timesheet to Invoice"
      description="Turn tracked hours and hourly rates into a clean printable invoice PDF."
    />
  );
}

export const tool: Tool = {
  id: "invoice-hours",
  name: "Timesheet to Invoice",
  category: "business",
  description: "Turn tracked hours and hourly rates into a clean printable invoice PDF.",
  status: "ready",
  keywords: ["timesheet invoice", "hourly invoice", "billing hours", "freelance"],
  guide: GUIDE,
  component: Component,
};
