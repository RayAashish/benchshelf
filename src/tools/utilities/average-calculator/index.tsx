import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Average Calculator"} />;
}

export const tool: Tool = {
  id: "average-calculator",
  name: "Average Calculator",
  category: "utilities",
  description: "Average Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["average-calculator", "average", "calculator", "utilities", "average calculator"],
  component: PlannedView,
};

export default tool;
