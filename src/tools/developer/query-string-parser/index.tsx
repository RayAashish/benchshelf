import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Query String Parser"} />;
}

export const tool: Tool = {
  id: "query-string-parser",
  name: "Query String Parser",
  category: "developer",
  description: "Query String Parser is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "query-string-parser",
    "query",
    "string",
    "parser",
    "developer",
    "query string parser",
  ],
  component: PlannedView,
};

export default tool;
