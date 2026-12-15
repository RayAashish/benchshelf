import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image to ICO"} />;
}

export const tool: Tool = {
  id: "image-to-ico",
  name: "Image to ICO",
  category: "images",
  description: "Image to ICO is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-to-ico", "image", "to", "ico", "images", "image to ico"],
  component: PlannedView,
};

export default tool;
