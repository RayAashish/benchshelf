import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Synthesize clean sine, square, or triangle test tones as downloadable WAV audio.",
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
      toolId="tone-generator"
      title="Tone Generator"
      description="Synthesize clean sine, square, or triangle test tones as downloadable WAV audio."
    />
  );
}

export const tool: Tool = {
  id: "tone-generator",
  name: "Tone Generator",
  category: "utilities",
  description: "Synthesize clean sine, square, or triangle test tones as downloadable WAV audio.",
  status: "ready",

  keywords: ["tone generator", "hz", "sine wave", "frequency", "wav"],
  guide: GUIDE,
  component: Component,
};
