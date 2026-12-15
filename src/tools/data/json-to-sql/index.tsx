import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON to SQL"} />;
}

export const tool: Tool = {
  id: "json-to-sql",
  name: "JSON to SQL",
  category: "data",
  description: "JSON to SQL is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-to-sql", "json", "to", "sql", "data", "json to sql"],
  component: PlannedView,
};

export default tool;
