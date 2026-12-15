import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Video Crop"} />;
}

export const tool: Tool = {
  id: "video-crop",
  name: "Video Crop",
  category: "media",
  description: "Video Crop is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["video-crop", "video", "crop", "media", "video crop"],
  component: PlannedView,
};

export default tool;
