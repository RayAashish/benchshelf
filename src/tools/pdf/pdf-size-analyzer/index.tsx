import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Size Analyzer"} />;
}

export const tool: Tool = {
  id: "pdf-size-analyzer",
  name: "PDF Size Analyzer",
  category: "pdf",
  description: "PDF Size Analyzer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-size-analyzer", "pdf", "size", "analyzer", "pdf size analyzer"],
  component: PlannedView,
};

export default tool;
