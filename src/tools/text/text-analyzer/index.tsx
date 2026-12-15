import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Text Analyzer"} />;
}

export const tool: Tool = {
  id: "text-analyzer",
  name: "Text Analyzer",
  category: "text",
  description: "Text Analyzer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["text-analyzer", "text", "analyzer", "text analyzer"],
  component: PlannedView,
};

export default tool;
