import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"XML Formatter"} />;
}

export const tool: Tool = {
  id: "xml-formatter",
  name: "XML Formatter",
  category: "developer",
  description: "XML Formatter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["xml-formatter", "xml", "formatter", "developer", "xml formatter"],
  component: PlannedView,
};

export default tool;
