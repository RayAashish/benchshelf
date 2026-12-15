import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Tip Calculator"} />;
}

export const tool: Tool = {
  id: "tip-calculator",
  name: "Tip Calculator",
  category: "utilities",
  description: "Tip Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["tip-calculator", "tip", "calculator", "utilities", "tip calculator"],
  component: PlannedView,
};

export default tool;
