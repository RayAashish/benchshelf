import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON Flatten"} />;
}

export const tool: Tool = {
  id: "json-flatten",
  name: "JSON Flatten",
  category: "data",
  description: "JSON Flatten is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-flatten", "json", "flatten", "data", "json flatten"],
  component: PlannedView,
};

export default tool;
