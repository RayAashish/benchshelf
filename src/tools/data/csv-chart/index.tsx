import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV Chart"} />;
}

export const tool: Tool = {
  id: "csv-chart",
  name: "CSV Chart",
  category: "data",
  description: "CSV Chart is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-chart", "csv", "chart", "data", "csv chart"],
  component: PlannedView,
};

export default tool;
