import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSS Pattern Generator"} />;
}

export const tool: Tool = {
  id: "css-pattern-generator",
  name: "CSS Pattern Generator",
  category: "images",
  description: "CSS Pattern Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "css-pattern-generator",
    "css",
    "pattern",
    "generator",
    "images",
    "css pattern generator",
  ],
  component: PlannedView,
};

export default tool;
