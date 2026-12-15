import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON Path"} />;
}

export const tool: Tool = {
  id: "json-path",
  name: "JSON Path",
  category: "data",
  description: "JSON Path is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-path", "json", "path", "data", "json path"],
  component: PlannedView,
};

export default tool;
