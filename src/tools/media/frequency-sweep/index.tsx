import type { Tool } from "../../../core/types";
import { AudioSynthView } from "../../../core/ui";

function ToolView() {
  return (
    <AudioSynthView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="sweep"
    />
  );
}

export const tool: Tool = {
  id: "frequency-sweep",
  name: "Frequency Sweep",
  category: "media",
  description: "Create linear or logarithmic frequency sweep test tones to check speakers offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: [
    "frequency sweep",
    "speaker test tone",
    "audio chirp wav",
    "headphone test 20hz 20khz",
  ],
  guide: {
    whatItDoes: "Synthesizes a phase-continuous sine sweep between any start and end frequency.",
    steps: [
      "Pick Logarithmic (smooth musical spacing) or Linear curve.",
      "Enter Start Hz, End Hz, and duration.",
      "Click Generate WAV audio to test speakers or save.",
    ],
    tips: ["Start at low speaker volume before sweeping high frequencies above 10 kHz."],
    goodToKnow: "Supports 20 Hz to 20,000 Hz at studio 44.1 kHz PCM quality.",
  },
  component: ToolView,
};
