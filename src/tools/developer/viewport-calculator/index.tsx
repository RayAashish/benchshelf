import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Viewport Unit Calculator"} />;
}

export const tool: Tool = {
  id: "viewport-calculator",
  name: "Viewport Unit Calculator",
  category: "developer",
  description: "Viewport Unit Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "viewport-calculator",
    "viewport",
    "calculator",
    "developer",
    "viewport unit calculator",
  ],
  component: PlannedView,
};

export default tool;
