import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV Formatter"} />;
}

export const tool: Tool = {
  id: "csv-formatter",
  name: "CSV Formatter",
  category: "data",
  description: "CSV Formatter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-formatter", "csv", "formatter", "data", "csv formatter"],
  component: PlannedView,
};

export default tool;
