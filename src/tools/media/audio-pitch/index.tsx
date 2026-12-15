import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Audio Pitch"} />;
}

export const tool: Tool = {
  id: "audio-pitch",
  name: "Audio Pitch",
  category: "media",
  description: "Audio Pitch is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["audio-pitch", "audio", "pitch", "media", "audio pitch"],
  component: PlannedView,
};

export default tool;
