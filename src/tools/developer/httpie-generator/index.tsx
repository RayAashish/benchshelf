import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"HTTPie Command Generator"} />;
}

export const tool: Tool = {
  id: "httpie-generator",
  name: "HTTPie Command Generator",
  category: "developer",
  description: "HTTPie Command Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["httpie-generator", "httpie", "generator", "developer", "httpie command generator"],
  component: PlannedView,
};

export default tool;
