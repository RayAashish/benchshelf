import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Batch Images"} />;
}

export const tool: Tool = {
  id: "batch-images",
  name: "Batch Images",
  category: "images",
  description: "Batch Images is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["batch-images", "batch", "images", "batch images"],
  component: PlannedView,
};

export default tool;
