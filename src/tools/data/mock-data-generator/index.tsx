import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Mock Data Generator"} />;
}

export const tool: Tool = {
  id: "mock-data-generator",
  name: "Mock Data Generator",
  category: "data",
  description: "Mock Data Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["mock-data-generator", "mock", "data", "generator", "mock data generator"],
  component: PlannedView,
};

export default tool;
