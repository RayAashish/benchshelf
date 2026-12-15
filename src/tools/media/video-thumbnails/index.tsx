import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Video Thumbnails"} />;
}

export const tool: Tool = {
  id: "video-thumbnails",
  name: "Video Thumbnails",
  category: "media",
  description: "Video Thumbnails is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["video-thumbnails", "video", "thumbnails", "media", "video thumbnails"],
  component: PlannedView,
};

export default tool;
