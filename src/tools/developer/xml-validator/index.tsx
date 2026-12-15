import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"XML Validator"} />;
}

export const tool: Tool = {
  id: "xml-validator",
  name: "XML Validator",
  category: "developer",
  description: "XML Validator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["xml-validator", "xml", "validator", "developer", "xml validator"],
  component: PlannedView,
};

export default tool;
