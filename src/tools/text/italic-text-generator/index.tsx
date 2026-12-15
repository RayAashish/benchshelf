import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Italic Text Generator"} />;
}

export const tool: Tool = {
  id: "italic-text-generator",
  name: "Italic Text Generator",
  category: "text",
  description: "Italic Text Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["italic-text-generator", "italic", "text", "generator", "italic text generator"],
  component: PlannedView,
};

export default tool;
