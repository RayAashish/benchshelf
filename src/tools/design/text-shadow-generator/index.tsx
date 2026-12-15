import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Text Shadow Generator"} />;
}

export const tool: Tool = {
  id: "text-shadow-generator",
  name: "Text Shadow Generator",
  category: "design",
  description: "Text Shadow Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "text-shadow-generator",
    "text",
    "shadow",
    "generator",
    "design",
    "text shadow generator",
  ],
  component: PlannedView,
};

export default tool;
