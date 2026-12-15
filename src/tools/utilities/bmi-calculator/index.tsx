import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"BMI Calculator"} />;
}

export const tool: Tool = {
  id: "bmi-calculator",
  name: "BMI Calculator",
  category: "utilities",
  description: "BMI Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["bmi-calculator", "bmi", "calculator", "utilities", "bmi calculator"],
  component: PlannedView,
};

export default tool;
