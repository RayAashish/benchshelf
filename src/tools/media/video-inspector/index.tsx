import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Video Inspector"} />;
}

export const tool: Tool = {
  id: "video-inspector",
  name: "Video Inspector",
  category: "media",
  description: "Video Inspector is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["video-inspector", "video", "inspector", "media", "video inspector"],
  component: PlannedView,
};

export default tool;
