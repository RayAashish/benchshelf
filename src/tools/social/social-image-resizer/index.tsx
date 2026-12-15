import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Social Image Resizer"} />;
}

export const tool: Tool = {
  id: "social-image-resizer",
  name: "Social Image Resizer",
  category: "social",
  description: "Social Image Resizer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["social-image-resizer", "social", "image", "resizer", "social image resizer"],
  component: PlannedView,
};

export default tool;
