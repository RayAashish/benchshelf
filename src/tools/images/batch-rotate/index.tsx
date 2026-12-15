import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Batch Rotate"} />;
}

export const tool: Tool = {
  id: "batch-rotate",
  name: "Batch Rotate",
  category: "images",
  description: "Batch Rotate is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["batch-rotate", "batch", "rotate", "images", "batch rotate"],
  component: PlannedView,
};

export default tool;
