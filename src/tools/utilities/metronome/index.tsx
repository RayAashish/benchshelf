import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Keep steady tempo beats visually between 40 and 220 BPM offline.",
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
      toolId="metronome"
      title="Metronome"
      description="Keep steady tempo beats visually between 40 and 220 BPM offline."
    />
  );
}

export const tool: Tool = {
  id: "metronome",
  name: "Metronome",
  category: "utilities",
  description: "Keep steady tempo beats visually between 40 and 220 BPM offline.",
  status: "ready",

  keywords: ["metronome", "bpm", "tempo", "music practice"],
  guide: GUIDE,
  component: Component,
};
