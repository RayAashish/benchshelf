import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Audio Volume"} />;
}

export const tool: Tool = {
  id: "audio-volume",
  name: "Audio Volume",
  category: "media",
  description: "Audio Volume is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["audio-volume", "audio", "volume", "media", "audio volume"],
  component: PlannedView,
};

export default tool;
