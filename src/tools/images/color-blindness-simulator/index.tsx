import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Color Blindness Simulator"} />;
}

export const tool: Tool = {
  id: "color-blindness-simulator",
  name: "Color Blindness Simulator",
  category: "images",
  description: "Color Blindness Simulator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "color-blindness-simulator",
    "color",
    "blindness",
    "simulator",
    "images",
    "color blindness simulator",
  ],
  component: PlannedView,
};

export default tool;
