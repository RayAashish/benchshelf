import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSS Minifier"} />;
}

export const tool: Tool = {
  id: "css-minifier",
  name: "CSS Minifier",
  category: "developer",
  description: "CSS Minifier is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["css-minifier", "css", "minifier", "developer", "css minifier"],
  component: PlannedView,
};

export default tool;
