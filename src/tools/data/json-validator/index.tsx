import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON Validator"} />;
}

export const tool: Tool = {
  id: "json-validator",
  name: "JSON Validator",
  category: "data",
  description: "JSON Validator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-validator", "json", "validator", "data", "json validator"],
  component: PlannedView,
};

export default tool;
