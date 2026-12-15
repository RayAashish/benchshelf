import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Audio Tempo"} />;
}

export const tool: Tool = {
  id: "audio-tempo",
  name: "Audio Tempo",
  category: "media",
  description: "Audio Tempo is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["audio-tempo", "audio", "tempo", "media", "audio tempo"],
  component: PlannedView,
};

export default tool;
