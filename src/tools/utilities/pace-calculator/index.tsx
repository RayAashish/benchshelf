import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Running Pace Calculator"} />;
}

export const tool: Tool = {
  id: "pace-calculator",
  name: "Running Pace Calculator",
  category: "utilities",
  description: "Running Pace Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pace-calculator", "pace", "calculator", "utilities", "running pace calculator"],
  component: PlannedView,
};

export default tool;
