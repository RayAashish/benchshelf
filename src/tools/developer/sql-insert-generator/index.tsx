import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"SQL INSERT Generator"} />;
}

export const tool: Tool = {
  id: "sql-insert-generator",
  name: "SQL INSERT Generator",
  category: "developer",
  description: "SQL INSERT Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "sql-insert-generator",
    "sql",
    "insert",
    "generator",
    "developer",
    "sql insert generator",
  ],
  component: PlannedView,
};

export default tool;
