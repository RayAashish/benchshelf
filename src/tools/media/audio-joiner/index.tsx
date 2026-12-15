import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Audio Joiner"} />;
}

export const tool: Tool = {
  id: "audio-joiner",
  name: "Audio Joiner",
  category: "media",
  description: "Audio Joiner is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["audio-joiner", "audio", "joiner", "media", "audio joiner"],
  component: PlannedView,
};

export default tool;
