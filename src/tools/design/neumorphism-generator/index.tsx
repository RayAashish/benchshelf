import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Neumorphism Generator"} />;
}

export const tool: Tool = {
  id: "neumorphism-generator",
  name: "Neumorphism Generator",
  category: "design",
  description: "Neumorphism Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "neumorphism-generator",
    "neumorphism",
    "generator",
    "design",
    "neumorphism generator",
  ],
  component: PlannedView,
};

export default tool;
