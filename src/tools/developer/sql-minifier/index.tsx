import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"SQL Minifier"} />;
}

export const tool: Tool = {
  id: "sql-minifier",
  name: "SQL Minifier",
  category: "developer",
  description: "SQL Minifier is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["sql-minifier", "sql", "minifier", "developer", "sql minifier"],
  component: PlannedView,
};

export default tool;
