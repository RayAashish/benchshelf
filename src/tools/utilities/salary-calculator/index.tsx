import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Hourly ↔ Annual Salary"} />;
}

export const tool: Tool = {
  id: "salary-calculator",
  name: "Hourly ↔ Annual Salary",
  category: "utilities",
  description: "Hourly ↔ Annual Salary is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["salary-calculator", "salary", "calculator", "utilities", "hourly ↔ annual salary"],
  component: PlannedView,
};

export default tool;
