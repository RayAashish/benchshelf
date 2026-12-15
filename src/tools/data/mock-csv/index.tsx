import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Mock CSV Generator"} />;
}

export const tool: Tool = {
  id: "mock-csv",
  name: "Mock CSV Generator",
  category: "data",
  description: "Mock CSV Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["mock-csv", "mock", "csv", "data", "mock csv generator"],
  component: PlannedView,
};

export default tool;
