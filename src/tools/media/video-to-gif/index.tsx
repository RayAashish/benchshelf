import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Video to GIF"} />;
}

export const tool: Tool = {
  id: "video-to-gif",
  name: "Video to GIF",
  category: "media",
  description: "Video to GIF is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["video-to-gif", "video", "to", "gif", "media", "video to gif"],
  component: PlannedView,
};

export default tool;
