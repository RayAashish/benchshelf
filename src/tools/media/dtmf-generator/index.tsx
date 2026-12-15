import type { Tool } from "../../../core/types";
import { AudioSynthView } from "../../../core/ui";

function ToolView() {
  return (
    <AudioSynthView toolId={tool.id} title={tool.name} description={tool.description} mode="dtmf" />
  );
}

export const tool: Tool = {
  id: "dtmf-generator",
  name: "DTMF Tone Generator",
  category: "media",
  description: "Generate classic touch-tone phone dial sequences as playable WAV audio.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["dtmf tones", "phone dial sound", "touch tone generator", "dial pad wav"],
  guide: {
    whatItDoes:
      "Synthesizes standard ITU-T Q.23 dual-frequency tones for digits 0-9, *, #, and A-D.",
    steps: [
      "Type a phone or key sequence like 5550199#.",
      "Pick tone duration in milliseconds.",
      "Click Generate WAV audio to play or download.",
    ],
    tips: ["Click Try an example to test a sample tone sequence right away."],
    goodToKnow: "Unsupported characters like spaces or dashes are safely skipped.",
  },
  component: ToolView,
};
