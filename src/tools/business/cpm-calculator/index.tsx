import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CPM Calculator"} />;
}

export const tool: Tool = {
  id: "cpm-calculator",
  name: "CPM Calculator",
  category: "business",
  description: "CPM Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["cpm-calculator", "cpm", "calculator", "business", "cpm calculator"],
  component: PlannedView,
};

export default tool;
