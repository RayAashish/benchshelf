import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"File Size Analyzer"} />;
}

export const tool: Tool = {
  id: "file-size-analyzer",
  name: "File Size Analyzer",
  category: "files",
  description: "File Size Analyzer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["file-size-analyzer", "file", "size", "analyzer", "files", "file size analyzer"],
  component: PlannedView,
};

export default tool;
