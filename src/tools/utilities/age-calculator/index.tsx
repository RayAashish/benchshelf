import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Age Calculator"} />;
}

export const tool: Tool = {
  id: "age-calculator",
  name: "Age Calculator",
  category: "utilities",
  description: "Age Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["age-calculator", "age", "calculator", "utilities", "age calculator"],
  component: PlannedView,
};

export default tool;
