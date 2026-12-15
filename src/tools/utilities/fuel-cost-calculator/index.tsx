import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Fuel Cost Calculator"} />;
}

export const tool: Tool = {
  id: "fuel-cost-calculator",
  name: "Fuel Cost Calculator",
  category: "utilities",
  description: "Fuel Cost Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "fuel-cost-calculator",
    "fuel",
    "cost",
    "calculator",
    "utilities",
    "fuel cost calculator",
  ],
  component: PlannedView,
};

export default tool;
