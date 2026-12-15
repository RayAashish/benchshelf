import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSS Button Generator"} />;
}

export const tool: Tool = {
  id: "css-button-generator",
  name: "CSS Button Generator",
  category: "design",
  description: "CSS Button Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "css-button-generator",
    "css",
    "button",
    "generator",
    "design",
    "css button generator",
  ],
  component: PlannedView,
};

export default tool;
