import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON Unescape"} />;
}

export const tool: Tool = {
  id: "json-unescape",
  name: "JSON Unescape",
  category: "data",
  description: "JSON Unescape is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-unescape", "json", "unescape", "data", "json unescape"],
  component: PlannedView,
};

export default tool;
