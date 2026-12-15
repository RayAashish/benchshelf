import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV Analyzer"} />;
}

export const tool: Tool = {
  id: "csv-analyzer",
  name: "CSV Analyzer",
  category: "data",
  description: "CSV Analyzer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-analyzer", "csv", "analyzer", "data", "csv analyzer"],
  component: PlannedView,
};

export default tool;
