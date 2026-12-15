import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Youtube Thumbnail Image"} />;
}

export const tool: Tool = {
  id: "youtube-thumbnail-image",
  name: "Youtube Thumbnail Image",
  category: "social",
  description: "Youtube Thumbnail Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "youtube-thumbnail-image",
    "youtube",
    "thumbnail",
    "image",
    "social",
    "youtube thumbnail image",
  ],
  component: PlannedView,
};

export default tool;
