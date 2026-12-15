import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Linkedin Post Image"} />;
}

export const tool: Tool = {
  id: "linkedin-post-image",
  name: "Linkedin Post Image",
  category: "social",
  description: "Linkedin Post Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["linkedin-post-image", "linkedin", "post", "image", "social", "linkedin post image"],
  component: PlannedView,
};

export default tool;
