import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate smooth white, pink, or brown background noise as local WAV audio.",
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
      toolId="noise-generator"
      title="White / Pink / Brown Noise"
      description="Generate smooth white, pink, or brown background noise as local WAV audio."
    />
  );
}

export const tool: Tool = {
  id: "noise-generator",
  name: "White / Pink / Brown Noise",
  category: "utilities",
  description: "Generate smooth white, pink, or brown background noise as local WAV audio.",
  status: "ready",

  keywords: ["noise generator", "white noise", "pink noise", "brown noise", "focus audio"],
  guide: GUIDE,
  component: Component,
};
