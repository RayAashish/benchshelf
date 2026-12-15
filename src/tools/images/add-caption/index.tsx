import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Add Caption"} />;
}

export const tool: Tool = {
  id: "add-caption",
  name: "Add Caption",
  category: "images",
  description: "Add Caption is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["add-caption", "add", "caption", "images", "add caption"],
  component: PlannedView,
};

export default tool;
