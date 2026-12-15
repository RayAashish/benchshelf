import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Video Frame Extractor"} />;
}

export const tool: Tool = {
  id: "video-frames",
  name: "Video Frame Extractor",
  category: "media",
  description: "Video Frame Extractor is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["video-frames", "video", "frames", "media", "video frame extractor"],
  component: PlannedView,
};

export default tool;
