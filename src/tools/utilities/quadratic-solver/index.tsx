import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Solve ax² + bx + c = 0 for real or complex roots along with vertex coordinates.",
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
      toolId="quadratic-solver"
      title="Quadratic Equation Solver"
      description="Solve ax² + bx + c = 0 for real or complex roots along with vertex coordinates."
    />
  );
}

export const tool: Tool = {
  id: "quadratic-solver",
  name: "Quadratic Equation Solver",
  category: "utilities",
  description: "Solve ax² + bx + c = 0 for real or complex roots along with vertex coordinates.",
  status: "ready",
  keywords: ["quadratic", "equation solver", "roots", "discriminant"],
  guide: GUIDE,
  component: Component,
};
