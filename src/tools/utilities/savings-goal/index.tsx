import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Savings Goal Calculator"} />;
}

export const tool: Tool = {
  id: "savings-goal",
  name: "Savings Goal Calculator",
  category: "utilities",
  description: "Savings Goal Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["savings-goal", "savings", "goal", "utilities", "savings goal calculator"],
  component: PlannedView,
};

export default tool;
