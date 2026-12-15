import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Instagram Story Image"} />;
}

export const tool: Tool = {
  id: "instagram-story-image",
  name: "Instagram Story Image",
  category: "social",
  description: "Instagram Story Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "instagram-story-image",
    "instagram",
    "story",
    "image",
    "social",
    "instagram story image",
  ],
  component: PlannedView,
};

export default tool;
