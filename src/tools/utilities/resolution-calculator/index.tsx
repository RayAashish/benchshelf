import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Resolution Calculator"} />;
}

export const tool: Tool = {
  id: "resolution-calculator",
  name: "Resolution Calculator",
  category: "utilities",
  description: "Resolution Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "resolution-calculator",
    "resolution",
    "calculator",
    "utilities",
    "resolution calculator",
  ],
  component: PlannedView,
};

export default tool;
