import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Settle shared group expenses fairly in the fewest possible payments.",
  steps: [
    "Enter each person and how much they paid (e.g. 'Alex: 120').",
    "Click Run locally.",
    "Share the clean 'who pays whom' summary.",
  ],
  tips: [
    "Works with any single currency symbol consistently without network exchange rates.",
    "Multiple payments by the same person are summed automatically.",
  ],
  goodToKnow: "All calculations happen strictly offline.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="expense-splitter"
      title="Group Expense Splitter"
      description="Balance shared trip or household expenses into minimum person-to-person settlements offline."
    />
  );
}

export const tool: Tool = {
  id: "expense-splitter",
  name: "Group Expense Splitter",
  category: "utilities",
  description:
    "Balance shared trip or household expenses into minimum person-to-person settlements offline.",
  status: "ready",

  keywords: ["expense splitter", "splitwise offline", "trip budget", "group expenses", "settle up"],
  guide: GUIDE,
  component: Component,
};
