import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Find the Greatest Common Divisor (GCD) and Least Common Multiple (LCM) of multiple numbers.",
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
      toolId="gcd-lcm"
      title="GCD & LCM Calculator"
      description="Find the Greatest Common Divisor (GCD) and Least Common Multiple (LCM) of multiple numbers."
    />
  );
}

export const tool: Tool = {
  id: "gcd-lcm",
  name: "GCD & LCM Calculator",
  category: "utilities",
  description:
    "Find the Greatest Common Divisor (GCD) and Least Common Multiple (LCM) of multiple numbers.",
  status: "ready",
  keywords: ["gcd", "lcm", "greatest common divisor", "least common multiple"],
  guide: GUIDE,
  component: Component,
};
