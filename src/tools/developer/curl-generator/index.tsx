import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"cURL Generator"} />;
}

export const tool: Tool = {
  id: "curl-generator",
  name: "cURL Generator",
  category: "developer",
  description: "cURL Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["curl-generator", "curl", "generator", "developer", "curl generator"],
  component: PlannedView,
};

export default tool;
