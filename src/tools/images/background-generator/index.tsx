import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Background Generator"} />;
}

export const tool: Tool = {
  id: "background-generator",
  name: "Background Generator",
  category: "images",
  description: "Background Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["background-generator", "background", "generator", "images", "background generator"],
  component: PlannedView,
};

export default tool;
