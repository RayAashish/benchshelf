import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JavaScript Playground"} />;
}

export const tool: Tool = {
  id: "javascript-playground",
  name: "JavaScript Playground",
  category: "developer",
  description: "JavaScript Playground is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "javascript-playground",
    "javascript",
    "playground",
    "developer",
    "javascript playground",
  ],
  component: PlannedView,
};

export default tool;
