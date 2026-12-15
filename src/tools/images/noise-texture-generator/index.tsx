import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Noise Texture Generator"} />;
}

export const tool: Tool = {
  id: "noise-texture-generator",
  name: "Noise Texture Generator",
  category: "images",
  description: "Noise Texture Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "noise-texture-generator",
    "noise",
    "texture",
    "generator",
    "images",
    "noise texture generator",
  ],
  component: PlannedView,
};

export default tool;
