import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Youtube Banner Image"} />;
}

export const tool: Tool = {
  id: "youtube-banner-image",
  name: "Youtube Banner Image",
  category: "social",
  description: "Youtube Banner Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "youtube-banner-image",
    "youtube",
    "banner",
    "image",
    "social",
    "youtube banner image",
  ],
  component: PlannedView,
};

export default tool;
