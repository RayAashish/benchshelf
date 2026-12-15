import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Audio Spectrogram"} />;
}

export const tool: Tool = {
  id: "audio-spectrogram",
  name: "Audio Spectrogram",
  category: "media",
  description: "Audio Spectrogram is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["audio-spectrogram", "audio", "spectrogram", "media", "audio spectrogram"],
  component: PlannedView,
};

export default tool;
