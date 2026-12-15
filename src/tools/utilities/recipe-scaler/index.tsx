import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Scale baking and cooking ingredient quantities up or down smoothly.",
  steps: [
    "Paste ingredients one per line.",
    "Set your multiplier (0.5 halves, 2 doubles, 1.5 adds half).",
    "Click Run locally and copy the scaled list.",
  ],
  tips: [
    "Handles decimals (1.5), fractions (3/4), mixed fractions (1 1/2), and Unicode fractions (½).",
    "Adjust oven baking time visually when pan sizes change.",
  ],
  goodToKnow: "Runs cleanly offline in your kitchen.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="recipe-scaler"
      title="Recipe Scaler"
      description="Double, halve, or multiply recipe ingredient lists including fractions like 1/2 and ½."
    />
  );
}

export const tool: Tool = {
  id: "recipe-scaler",
  name: "Recipe Scaler",
  category: "utilities",
  description:
    "Double, halve, or multiply recipe ingredient lists including fractions like 1/2 and ½.",
  status: "ready",

  keywords: ["recipe scaler", "cooking fractions", "double recipe", "half recipe", "ingredients"],
  guide: GUIDE,
  component: Component,
};
