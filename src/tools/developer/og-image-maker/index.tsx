import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"OG Image Maker"} />;
}

export const tool: Tool = {
  id: "og-image-maker",
  name: "OG Image Maker",
  category: "developer",
  description: "OG Image Maker is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["og-image-maker", "og", "image", "maker", "developer", "og image maker"],
  component: PlannedView,
};

export default tool;
