import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Transform"} />;
}

export const tool: Tool = {
  id: "image-transform",
  name: "Image Transform",
  category: "images",
  description: "Image Transform is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-transform", "image", "transform", "images", "image transform"],
  component: PlannedView,
};

export default tool;
