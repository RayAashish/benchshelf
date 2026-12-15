import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Glassmorphism Generator"} />;
}

export const tool: Tool = {
  id: "glassmorphism-generator",
  name: "Glassmorphism Generator",
  category: "design",
  description: "Glassmorphism Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "glassmorphism-generator",
    "glassmorphism",
    "generator",
    "design",
    "glassmorphism generator",
  ],
  component: PlannedView,
};

export default tool;
