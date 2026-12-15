import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Video Screenshot"} />;
}

export const tool: Tool = {
  id: "video-frame",
  name: "Video Screenshot",
  category: "media",
  description: "Video Screenshot is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["video-frame", "video", "frame", "media", "video screenshot"],
  component: PlannedView,
};

export default tool;
