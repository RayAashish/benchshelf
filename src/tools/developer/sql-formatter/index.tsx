import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"SQL Formatter"} />;
}

export const tool: Tool = {
  id: "sql-formatter",
  name: "SQL Formatter",
  category: "developer",
  description: "SQL Formatter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["sql-formatter", "sql", "formatter", "developer", "sql formatter"],
  component: PlannedView,
};

export default tool;
