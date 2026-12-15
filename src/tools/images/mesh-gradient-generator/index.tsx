import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Mesh Gradient Generator"} />;
}

export const tool: Tool = {
  id: "mesh-gradient-generator",
  name: "Mesh Gradient Generator",
  category: "images",
  description: "Mesh Gradient Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "mesh-gradient-generator",
    "mesh",
    "gradient",
    "generator",
    "images",
    "mesh gradient generator",
  ],
  component: PlannedView,
};

export default tool;
