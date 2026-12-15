import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Proportion Calculator"} />;
}

export const tool: Tool = {
  id: "proportion-calculator",
  name: "Proportion Calculator",
  category: "utilities",
  description: "Proportion Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "proportion-calculator",
    "proportion",
    "calculator",
    "utilities",
    "proportion calculator",
  ],
  component: PlannedView,
};

export default tool;
