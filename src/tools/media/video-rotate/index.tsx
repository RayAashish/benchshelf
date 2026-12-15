import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Video Rotate"} />;
}

export const tool: Tool = {
  id: "video-rotate",
  name: "Video Rotate",
  category: "media",
  description: "Video Rotate is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["video-rotate", "video", "rotate", "media", "video rotate"],
  component: PlannedView,
};

export default tool;
