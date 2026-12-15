import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Bold Text Generator"} />;
}

export const tool: Tool = {
  id: "bold-text-generator",
  name: "Bold Text Generator",
  category: "text",
  description: "Bold Text Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["bold-text-generator", "bold", "text", "generator", "bold text generator"],
  component: PlannedView,
};

export default tool;
