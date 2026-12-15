import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Statistics Calculator"} />;
}

export const tool: Tool = {
  id: "statistics-calculator",
  name: "Statistics Calculator",
  category: "data",
  description: "Statistics Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["statistics-calculator", "statistics", "calculator", "data", "statistics calculator"],
  component: PlannedView,
};

export default tool;
