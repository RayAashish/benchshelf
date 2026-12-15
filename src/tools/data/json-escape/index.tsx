import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON Escape"} />;
}

export const tool: Tool = {
  id: "json-escape",
  name: "JSON Escape",
  category: "data",
  description: "JSON Escape is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-escape", "json", "escape", "data", "json escape"],
  component: PlannedView,
};

export default tool;
