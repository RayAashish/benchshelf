import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Week Number"} />;
}

export const tool: Tool = {
  id: "week-number",
  name: "Week Number",
  category: "utilities",
  description: "Week Number is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["week-number", "week", "number", "utilities", "week number"],
  component: PlannedView,
};

export default tool;
