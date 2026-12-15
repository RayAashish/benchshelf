import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Placeholder Image Generator"} />;
}

export const tool: Tool = {
  id: "placeholder-image",
  name: "Placeholder Image Generator",
  category: "images",
  description: "Placeholder Image Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["placeholder-image", "placeholder", "image", "images", "placeholder image generator"],
  component: PlannedView,
};

export default tool;
