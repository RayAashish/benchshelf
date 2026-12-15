import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Instagram Post Image"} />;
}

export const tool: Tool = {
  id: "instagram-post-image",
  name: "Instagram Post Image",
  category: "social",
  description: "Instagram Post Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "instagram-post-image",
    "instagram",
    "post",
    "image",
    "social",
    "instagram post image",
  ],
  component: PlannedView,
};

export default tool;
