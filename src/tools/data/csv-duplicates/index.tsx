import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV Duplicate Remover"} />;
}

export const tool: Tool = {
  id: "csv-duplicates",
  name: "CSV Duplicate Remover",
  category: "data",
  description: "CSV Duplicate Remover is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-duplicates", "csv", "duplicates", "data", "csv duplicate remover"],
  component: PlannedView,
};

export default tool;
