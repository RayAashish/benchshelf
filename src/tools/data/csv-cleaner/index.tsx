import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV Cleaner"} />;
}

export const tool: Tool = {
  id: "csv-cleaner",
  name: "CSV Cleaner",
  category: "data",
  description: "CSV Cleaner is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-cleaner", "csv", "cleaner", "data", "csv cleaner"],
  component: PlannedView,
};

export default tool;
