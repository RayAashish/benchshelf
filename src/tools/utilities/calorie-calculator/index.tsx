import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Calorie Calculator (TDEE)"} />;
}

export const tool: Tool = {
  id: "calorie-calculator",
  name: "Calorie Calculator (TDEE)",
  category: "utilities",
  description: "Calorie Calculator (TDEE) is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "calorie-calculator",
    "calorie",
    "calculator",
    "utilities",
    "calorie calculator (tdee)",
  ],
  component: PlannedView,
};

export default tool;
