import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Ratio Calculator"} />;
}

export const tool: Tool = {
  id: "ratio-calculator",
  name: "Ratio Calculator",
  category: "utilities",
  description: "Ratio Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["ratio-calculator", "ratio", "calculator", "utilities", "ratio calculator"],
  component: PlannedView,
};

export default tool;
