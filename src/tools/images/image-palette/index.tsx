import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Palette"} />;
}

export const tool: Tool = {
  id: "image-palette",
  name: "Image Palette",
  category: "images",
  description: "Image Palette is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-palette", "image", "palette", "images", "image palette"],
  component: PlannedView,
};

export default tool;
