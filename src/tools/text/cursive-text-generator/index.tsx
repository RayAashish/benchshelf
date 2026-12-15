import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Cursive Text Generator"} />;
}

export const tool: Tool = {
  id: "cursive-text-generator",
  name: "Cursive Text Generator",
  category: "text",
  description: "Cursive Text Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["cursive-text-generator", "cursive", "text", "generator", "cursive text generator"],
  component: PlannedView,
};

export default tool;
