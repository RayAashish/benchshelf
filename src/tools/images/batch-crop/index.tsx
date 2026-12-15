import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Batch Crop"} />;
}

export const tool: Tool = {
  id: "batch-crop",
  name: "Batch Crop",
  category: "images",
  description: "Batch Crop is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["batch-crop", "batch", "crop", "images", "batch crop"],
  component: PlannedView,
};

export default tool;
