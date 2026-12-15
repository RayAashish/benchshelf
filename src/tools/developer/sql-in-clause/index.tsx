import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"SQL IN Clause Generator"} />;
}

export const tool: Tool = {
  id: "sql-in-clause",
  name: "SQL IN Clause Generator",
  category: "developer",
  description: "SQL IN Clause Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["sql-in-clause", "sql", "in", "clause", "developer", "sql in clause generator"],
  component: PlannedView,
};

export default tool;
