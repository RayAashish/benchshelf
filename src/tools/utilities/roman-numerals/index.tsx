import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Convert integers (1–3999) to Roman numerals and canonical Roman strings back to numbers.",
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
      toolId="roman-numerals"
      title="Roman Numeral Converter"
      description="Convert integers (1–3999) to Roman numerals and canonical Roman strings back to numbers."
    />
  );
}

export const tool: Tool = {
  id: "roman-numerals",
  name: "Roman Numeral Converter",
  category: "utilities",
  description:
    "Convert integers (1–3999) to Roman numerals and canonical Roman strings back to numbers.",
  status: "ready",
  keywords: ["roman numerals", "mcmlxxxiv", "year converter"],
  guide: GUIDE,
  component: Component,
};
