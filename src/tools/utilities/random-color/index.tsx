import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Roll fresh random hex colors and copy hex codes in one click.",
  steps: [
    "Enter or adjust your inputs in step 1.",
    "Review the live preview or run the action.",
    "Copy or save your result locally.",
  ],
  tips: ["Everything works with Wi-Fi turned off.", "Original files remain untouched."],
  goodToKnow: "All generation, decoding, timers, and randomness execute strictly on your computer.",
};

export function Component() {
  return (
    <UtilitiesInteractiveView
      toolId="random-color"
      title="Random Color Generator"
      description="Roll fresh random hex colors and copy hex codes in one click."
    />
  );
}

export const tool: Tool = {
  id: "random-color",
  name: "Random Color Generator",
  category: "utilities",
  description: "Roll fresh random hex colors and copy hex codes in one click.",
  status: "ready",

  keywords: ["random color", "hex picker", "palette", "color inspiration"],
  guide: GUIDE,
  component: Component,
};
