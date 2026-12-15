import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"X Header Image"} />;
}

export const tool: Tool = {
  id: "x-header-image",
  name: "X Header Image",
  category: "social",
  description: "X Header Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["x-header-image", "x", "header", "image", "social", "x header image"],
  component: PlannedView,
};

export default tool;
