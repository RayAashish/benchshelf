import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Batch Resize"} />;
}

export const tool: Tool = {
  id: "batch-resize",
  name: "Batch Resize",
  category: "images",
  description: "Batch Resize is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["batch-resize", "batch", "resize", "images", "batch resize"],
  component: PlannedView,
};

export default tool;
