import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON Viewer"} />;
}

export const tool: Tool = {
  id: "json-viewer",
  name: "JSON Viewer",
  category: "data",
  description: "JSON Viewer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-viewer", "json", "viewer", "data", "json viewer"],
  component: PlannedView,
};

export default tool;
