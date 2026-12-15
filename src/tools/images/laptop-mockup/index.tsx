import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Laptop Mockup"} />;
}

export const tool: Tool = {
  id: "laptop-mockup",
  name: "Laptop Mockup",
  category: "images",
  description: "Laptop Mockup is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["laptop-mockup", "laptop", "mockup", "images", "laptop mockup"],
  component: PlannedView,
};

export default tool;
