import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"ROAS Calculator"} />;
}

export const tool: Tool = {
  id: "roas-calculator",
  name: "ROAS Calculator",
  category: "business",
  description: "ROAS Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["roas-calculator", "roas", "calculator", "business", "roas calculator"],
  component: PlannedView,
};

export default tool;
