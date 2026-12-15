import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Expense Report"} />;
}

export const tool: Tool = {
  id: "expense-report",
  name: "Expense Report",
  category: "business",
  description: "Expense Report is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["expense-report", "expense", "report", "business", "expense report"],
  component: PlannedView,
};

export default tool;
