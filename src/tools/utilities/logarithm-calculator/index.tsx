import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Logarithm Calculator"} />;
}

export const tool: Tool = {
  id: "logarithm-calculator",
  name: "Logarithm Calculator",
  category: "utilities",
  description: "Logarithm Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "logarithm-calculator",
    "logarithm",
    "calculator",
    "utilities",
    "logarithm calculator",
  ],
  component: PlannedView,
};

export default tool;
