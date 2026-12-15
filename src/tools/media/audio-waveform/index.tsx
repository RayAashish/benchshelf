import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Audio Waveform"} />;
}

export const tool: Tool = {
  id: "audio-waveform",
  name: "Audio Waveform",
  category: "media",
  description: "Audio Waveform is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["audio-waveform", "audio", "waveform", "media", "audio waveform"],
  component: PlannedView,
};

export default tool;
