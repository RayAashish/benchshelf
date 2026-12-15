import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"EXIF Viewer"} />;
}

export const tool: Tool = {
  id: "exif-viewer",
  name: "EXIF Viewer",
  category: "security",
  description: "EXIF Viewer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["exif-viewer", "exif", "viewer", "security", "exif viewer"],
  component: PlannedView,
};

export default tool;
