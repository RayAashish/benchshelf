import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"X Post Image"} />;
}

export const tool: Tool = {
  id: "x-post-image",
  name: "X Post Image",
  category: "social",
  description: "X Post Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["x-post-image", "x", "post", "image", "social", "x post image"],
  component: PlannedView,
};

export default tool;
