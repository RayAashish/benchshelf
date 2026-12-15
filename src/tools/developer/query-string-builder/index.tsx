import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Query String Builder"} />;
}

export const tool: Tool = {
  id: "query-string-builder",
  name: "Query String Builder",
  category: "developer",
  description: "Query String Builder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "query-string-builder",
    "query",
    "string",
    "builder",
    "developer",
    "query string builder",
  ],
  component: PlannedView,
};

export default tool;
