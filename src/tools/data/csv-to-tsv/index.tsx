import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV To TSV"} />;
}

export const tool: Tool = {
  id: "csv-to-tsv",
  name: "CSV To TSV",
  category: "data",
  description: "CSV To TSV is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-to-tsv", "csv", "to", "tsv", "data", "csv to tsv"],
  component: PlannedView,
};

export default tool;
