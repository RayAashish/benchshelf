import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV To SQL"} />;
}

export const tool: Tool = {
  id: "csv-to-sql",
  name: "CSV To SQL",
  category: "data",
  description: "CSV To SQL is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-to-sql", "csv", "to", "sql", "data", "csv to sql"],
  component: PlannedView,
};

export default tool;
