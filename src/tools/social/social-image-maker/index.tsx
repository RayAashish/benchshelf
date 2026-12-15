import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Social Image Maker"} />;
}

export const tool: Tool = {
  id: "social-image-maker",
  name: "Social Image Maker",
  category: "social",
  description: "Social Image Maker is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["social-image-maker", "social", "image", "maker", "social image maker"],
  component: PlannedView,
};

export default tool;
