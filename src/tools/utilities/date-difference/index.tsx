import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Date Difference"} />;
}

export const tool: Tool = {
  id: "date-difference",
  name: "Date Difference",
  category: "utilities",
  description: "Date Difference is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["date-difference", "date", "difference", "utilities", "date difference"],
  component: PlannedView,
};

export default tool;
