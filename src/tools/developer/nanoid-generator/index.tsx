import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Nano ID Generator"} />;
}

export const tool: Tool = {
  id: "nanoid-generator",
  name: "Nano ID Generator",
  category: "developer",
  description: "Nano ID Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["nanoid-generator", "nanoid", "generator", "developer", "nano id generator"],
  component: PlannedView,
};

export default tool;
