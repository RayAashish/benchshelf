import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"cURL Converter"} />;
}

export const tool: Tool = {
  id: "curl-converter",
  name: "cURL Converter",
  category: "developer",
  description: "cURL Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["curl-converter", "curl", "converter", "developer", "curl converter"],
  component: PlannedView,
};

export default tool;
