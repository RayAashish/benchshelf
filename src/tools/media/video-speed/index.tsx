import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Video Speed"} />;
}

export const tool: Tool = {
  id: "video-speed",
  name: "Video Speed",
  category: "media",
  description: "Video Speed is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["video-speed", "video", "speed", "media", "video speed"],
  component: PlannedView,
};

export default tool;
