import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSS Noise Generator"} />;
}

export const tool: Tool = {
  id: "css-noise-generator",
  name: "CSS Noise Generator",
  category: "design",
  description: "CSS Noise Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["css-noise-generator", "css", "noise", "generator", "design", "css noise generator"],
  component: PlannedView,
};

export default tool;
