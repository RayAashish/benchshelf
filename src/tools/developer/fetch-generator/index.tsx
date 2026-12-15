import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"fetch() Code Generator"} />;
}

export const tool: Tool = {
  id: "fetch-generator",
  name: "fetch() Code Generator",
  category: "developer",
  description: "fetch() Code Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["fetch-generator", "fetch", "generator", "developer", "fetch() code generator"],
  component: PlannedView,
};

export default tool;
