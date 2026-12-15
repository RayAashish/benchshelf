import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Standard Deviation Calculator"} />;
}

export const tool: Tool = {
  id: "standard-deviation",
  name: "Standard Deviation Calculator",
  category: "data",
  description: "Standard Deviation Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "standard-deviation",
    "standard",
    "deviation",
    "data",
    "standard deviation calculator",
  ],
  component: PlannedView,
};

export default tool;
