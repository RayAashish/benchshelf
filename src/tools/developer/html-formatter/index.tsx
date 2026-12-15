import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"HTML Formatter"} />;
}

export const tool: Tool = {
  id: "html-formatter",
  name: "HTML Formatter",
  category: "developer",
  description: "HTML Formatter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["html-formatter", "html", "formatter", "developer", "html formatter"],
  component: PlannedView,
};

export default tool;
