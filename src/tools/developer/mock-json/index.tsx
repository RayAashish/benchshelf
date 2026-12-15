import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Mock JSON Generator"} />;
}

export const tool: Tool = {
  id: "mock-json",
  name: "Mock JSON Generator",
  category: "developer",
  description: "Mock JSON Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["mock-json", "mock", "json", "developer", "mock json generator"],
  component: PlannedView,
};

export default tool;
