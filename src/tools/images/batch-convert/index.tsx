import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Batch Convert"} />;
}

export const tool: Tool = {
  id: "batch-convert",
  name: "Batch Convert",
  category: "images",
  description: "Batch Convert is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["batch-convert", "batch", "convert", "images", "batch convert"],
  component: PlannedView,
};

export default tool;
