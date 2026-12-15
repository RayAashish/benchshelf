import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"TSV to CSV"} />;
}

export const tool: Tool = {
  id: "tsv-to-csv",
  name: "TSV to CSV",
  category: "data",
  description: "TSV to CSV is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["tsv-to-csv", "tsv", "to", "csv", "data", "tsv to csv"],
  component: PlannedView,
};

export default tool;
