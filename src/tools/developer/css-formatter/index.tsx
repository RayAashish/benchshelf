import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSS Formatter"} />;
}

export const tool: Tool = {
  id: "css-formatter",
  name: "CSS Formatter",
  category: "developer",
  description: "CSS Formatter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["css-formatter", "css", "formatter", "developer", "css formatter"],
  component: PlannedView,
};

export default tool;
