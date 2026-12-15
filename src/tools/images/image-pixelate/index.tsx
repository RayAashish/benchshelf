import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Pixelate"} />;
}

export const tool: Tool = {
  id: "image-pixelate",
  name: "Image Pixelate",
  category: "images",
  description: "Image Pixelate is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-pixelate", "image", "pixelate", "images", "image pixelate"],
  component: PlannedView,
};

export default tool;
