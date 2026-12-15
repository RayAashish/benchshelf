import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Electricity Cost Calculator"} />;
}

export const tool: Tool = {
  id: "electricity-cost-calculator",
  name: "Electricity Cost Calculator",
  category: "utilities",
  description: "Electricity Cost Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "electricity-cost-calculator",
    "electricity",
    "cost",
    "calculator",
    "utilities",
    "electricity cost calculator",
  ],
  component: PlannedView,
};

export default tool;
