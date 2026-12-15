import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"HTML Minifier"} />;
}

export const tool: Tool = {
  id: "html-minifier",
  name: "HTML Minifier",
  category: "developer",
  description: "HTML Minifier is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["html-minifier", "html", "minifier", "developer", "html minifier"],
  component: PlannedView,
};

export default tool;
