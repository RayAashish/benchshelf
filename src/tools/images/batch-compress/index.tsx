import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Batch Compress"} />;
}

export const tool: Tool = {
  id: "batch-compress",
  name: "Batch Compress",
  category: "images",
  description: "Batch Compress is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["batch-compress", "batch", "compress", "images", "batch compress"],
  component: PlannedView,
};

export default tool;
