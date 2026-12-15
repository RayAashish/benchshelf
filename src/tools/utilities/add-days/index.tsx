import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Add / Subtract Days"} />;
}

export const tool: Tool = {
  id: "add-days",
  name: "Add / Subtract Days",
  category: "utilities",
  description: "Add / Subtract Days is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["add-days", "add", "days", "utilities", "add / subtract days"],
  component: PlannedView,
};

export default tool;
