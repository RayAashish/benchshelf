import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Hex Viewer"} />;
}

export const tool: Tool = {
  id: "hex-viewer",
  name: "Hex Viewer",
  category: "developer",
  description: "Hex Viewer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["hex-viewer", "hex", "viewer", "developer", "hex viewer"],
  component: PlannedView,
};

export default tool;
