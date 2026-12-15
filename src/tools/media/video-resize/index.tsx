import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Video Resize"} />;
}

export const tool: Tool = {
  id: "video-resize",
  name: "Video Resize",
  category: "media",
  description: "Video Resize is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["video-resize", "video", "resize", "media", "video resize"],
  component: PlannedView,
};

export default tool;
