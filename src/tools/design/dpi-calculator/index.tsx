import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"DPI & Print Size"} />;
}

export const tool: Tool = {
  id: "dpi-calculator",
  name: "DPI & Print Size",
  category: "design",
  description: "DPI & Print Size is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["dpi-calculator", "dpi", "calculator", "design", "dpi & print size"],
  component: PlannedView,
};

export default tool;
