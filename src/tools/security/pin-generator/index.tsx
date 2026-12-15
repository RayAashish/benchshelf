import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PIN Generator"} />;
}

export const tool: Tool = {
  id: "pin-generator",
  name: "PIN Generator",
  category: "security",
  description: "PIN Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pin-generator", "pin", "generator", "security", "pin generator"],
  component: PlannedView,
};

export default tool;
