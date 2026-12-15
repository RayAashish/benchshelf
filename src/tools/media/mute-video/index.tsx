import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Mute Video"} />;
}

export const tool: Tool = {
  id: "mute-video",
  name: "Mute Video",
  category: "media",
  description: "Mute Video is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["mute-video", "mute", "video", "media", "mute video"],
  component: PlannedView,
};

export default tool;
