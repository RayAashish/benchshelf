import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSS clamp() Generator"} />;
}

export const tool: Tool = {
  id: "clamp-generator",
  name: "CSS clamp() Generator",
  category: "developer",
  description: "CSS clamp() Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["clamp-generator", "clamp", "generator", "developer", "css clamp() generator"],
  component: PlannedView,
};

export default tool;
