import type { Tool } from "../../../core/types";
import { AudioSynthView } from "../../../core/ui";

function ToolView() {
  return (
    <AudioSynthView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="binaural"
    />
  );
}

export const tool: Tool = {
  id: "binaural-beats",
  name: "Binaural Beats",
  category: "media",
  description: "Synthesize custom stereo binaural beats and download clean PCM WAV tracks offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["binaural beats", "theta wave", "alpha wave focus", "tone generator stereo"],
  guide: {
    whatItDoes:
      "Generates a stereo WAV file with slightly offset frequencies in the left and right ears.",
    steps: [
      "Pick a brainwave preset (Theta, Alpha, Beta) or customize Carrier Hz and Beat Hz.",
      "Set your clip duration in seconds.",
      "Click Generate WAV audio to listen or save.",
    ],
    tips: ["Use stereo headphones so each ear hears its distinct pure tone."],
    goodToKnow: "Pure mathematics synthesized on your CPU into uncompressed 16-bit PCM WAV.",
  },
  component: ToolView,
};
