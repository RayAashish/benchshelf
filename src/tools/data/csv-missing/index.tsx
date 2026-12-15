import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV Missing"} />;
}

export const tool: Tool = {
  id: "csv-missing",
  name: "CSV Missing",
  category: "data",
  description: "CSV Missing is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-missing", "csv", "missing", "data", "csv missing"],
  component: PlannedView,
};

export default tool;
