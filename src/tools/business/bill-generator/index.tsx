import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Simple Bill Generator"} />;
}

export const tool: Tool = {
  id: "bill-generator",
  name: "Simple Bill Generator",
  category: "business",
  description: "Simple Bill Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["bill-generator", "bill", "generator", "business", "simple bill generator"],
  component: PlannedView,
};

export default tool;
