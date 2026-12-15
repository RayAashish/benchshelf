import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"File Type Detector"} />;
}

export const tool: Tool = {
  id: "file-type-detector",
  name: "File Type Detector",
  category: "files",
  description: "File Type Detector is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["file-type-detector", "file", "type", "detector", "files", "file type detector"],
  component: PlannedView,
};

export default tool;
