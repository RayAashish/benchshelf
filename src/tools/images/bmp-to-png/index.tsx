import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"BMP To PNG"} />;
}

export const tool: Tool = {
  id: "bmp-to-png",
  name: "BMP To PNG",
  category: "images",
  description: "BMP To PNG is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["bmp-to-png", "bmp", "to", "png", "images", "bmp to png"],
  component: PlannedView,
};

export default tool;
