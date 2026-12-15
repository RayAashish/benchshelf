import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Optimizer"} />;
}

export const tool: Tool = {
  id: "image-optimizer",
  name: "Image Optimizer",
  category: "images",
  description: "Image Optimizer is planned for a future release of Benchshelf.",
  status: "planned",
  aliasOf: "image-compress",
  keywords: ["image-optimizer", "image", "optimizer", "images", "image optimizer"],
  component: PlannedView,
};

export default tool;
