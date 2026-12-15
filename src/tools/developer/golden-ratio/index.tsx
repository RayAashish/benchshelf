import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Golden Ratio Calculator"} />;
}

export const tool: Tool = {
  id: "golden-ratio",
  name: "Golden Ratio Calculator",
  category: "developer",
  description: "Golden Ratio Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["golden-ratio", "golden", "ratio", "developer", "golden ratio calculator"],
  component: PlannedView,
};

export default tool;
