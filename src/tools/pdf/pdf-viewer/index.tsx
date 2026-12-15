import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Viewer"} />;
}

export const tool: Tool = {
  id: "pdf-viewer",
  name: "PDF Viewer",
  category: "pdf",
  description: "PDF Viewer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-viewer", "pdf", "viewer", "pdf viewer"],
  component: PlannedView,
};

export default tool;
