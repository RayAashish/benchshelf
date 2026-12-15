import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV Validator"} />;
}

export const tool: Tool = {
  id: "csv-validator",
  name: "CSV Validator",
  category: "data",
  description: "CSV Validator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-validator", "csv", "validator", "data", "csv validator"],
  component: PlannedView,
};

export default tool;
