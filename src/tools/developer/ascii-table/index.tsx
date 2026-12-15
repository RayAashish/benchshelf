import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"ASCII Table"} />;
}

export const tool: Tool = {
  id: "ascii-table",
  name: "ASCII Table",
  category: "developer",
  description: "ASCII Table is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["ascii-table", "ascii", "table", "developer", "ascii table"],
  component: PlannedView,
};

export default tool;
