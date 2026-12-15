import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate diverse placeholder names offline for testing forms and mockups.",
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
      toolId="random-name"
      title="Random Name Generator"
      description="Generate diverse placeholder names offline for testing forms and mockups."
    />
  );
}

export const tool: Tool = {
  id: "random-name",
  name: "Random Name Generator",
  category: "utilities",
  description: "Generate diverse placeholder names offline for testing forms and mockups.",
  status: "ready",

  keywords: ["random name", "placeholder name", "fake name", "mock data"],
  guide: GUIDE,
  component: Component,
};
