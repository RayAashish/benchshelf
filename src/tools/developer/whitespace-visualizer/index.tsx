import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Whitespace Visualizer"} />;
}

export const tool: Tool = {
  id: "whitespace-visualizer",
  name: "Whitespace Visualizer",
  category: "developer",
  description: "Whitespace Visualizer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "whitespace-visualizer",
    "whitespace",
    "visualizer",
    "developer",
    "whitespace visualizer",
  ],
  component: PlannedView,
};

export default tool;
