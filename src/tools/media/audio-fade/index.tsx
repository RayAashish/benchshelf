import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="audio-fade"
      accept={tool.accepts ?? []}
      step2Label="FADE LENGTHS"
      actionLabel="Apply fade"
      showFadeInputs
      outputSuffix="-faded"
    />
  );
}

export const tool: Tool = {
  id: "audio-fade",
  name: "Audio Fade",
  category: "media",
  description: "Add smooth fade-in and fade-out transitions to the start and end of audio.",
  status: "ready",
  tier: "v2",
  accepts: [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus", ".webm"],
  keywords: ["fade in audio", "fade out mp3", "smooth audio ending", "intro fade"],
  guide: {
    whatItDoes: "Smoothly ramps volume up at the start and down before the track finishes.",
    steps: [
      "Select your audio file.",
      "Set the fade-in and fade-out lengths in seconds.",
      "Click Apply fade and save the result.",
    ],
    tips: ["Set either value to 0 seconds if you only want a fade-in or only a fade-out."],
    goodToKnow:
      "Fade durations automatically scale down if the audio clip is shorter than expected.",
  },
  component: ToolView,
};
