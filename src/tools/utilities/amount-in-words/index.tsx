import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Write monetary amounts cleanly in words for cheques and formal payment forms.",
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
      toolId="amount-in-words"
      title="Amount in Words (Cheque Writer)"
      description="Write monetary amounts cleanly in words for cheques and formal payment forms."
    />
  );
}

export const tool: Tool = {
  id: "amount-in-words",
  name: "Amount in Words (Cheque Writer)",
  category: "utilities",
  description: "Write monetary amounts cleanly in words for cheques and formal payment forms.",
  status: "ready",
  keywords: ["amount in words", "cheque writer", "check writer", "words"],
  guide: GUIDE,
  component: Component,
};
