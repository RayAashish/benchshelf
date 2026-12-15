import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Inflation Calculator"} />;
}

export const tool: Tool = {
  id: "inflation-calculator",
  name: "Inflation Calculator",
  category: "utilities",
  description: "Inflation Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "inflation-calculator",
    "inflation",
    "calculator",
    "utilities",
    "inflation calculator",
  ],
  component: PlannedView,
};

export default tool;
