import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Percentile Calculator"} />;
}

export const tool: Tool = {
  id: "percentile-calculator",
  name: "Percentile Calculator",
  category: "data",
  description: "Percentile Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["percentile-calculator", "percentile", "calculator", "data", "percentile calculator"],
  component: PlannedView,
};

export default tool;
