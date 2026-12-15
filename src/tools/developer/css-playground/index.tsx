import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSS Playground"} />;
}

export const tool: Tool = {
  id: "css-playground",
  name: "CSS Playground",
  category: "developer",
  description: "CSS Playground is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["css-playground", "css", "playground", "developer", "css playground"],
  component: PlannedView,
};

export default tool;
