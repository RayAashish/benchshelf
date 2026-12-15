import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Test primality, compute prime factorization, and find the next prime number.",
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
      toolId="prime-checker"
      title="Prime Number Checker"
      description="Test primality, compute prime factorization, and find the next prime number."
    />
  );
}

export const tool: Tool = {
  id: "prime-checker",
  name: "Prime Number Checker",
  category: "utilities",
  description: "Test primality, compute prime factorization, and find the next prime number.",
  status: "ready",
  keywords: ["prime", "prime factor", "primality", "composite"],
  guide: GUIDE,
  component: Component,
};
