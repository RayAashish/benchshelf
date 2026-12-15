import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Grayscale Image"} />;
}

export const tool: Tool = {
  id: "grayscale-image",
  name: "Grayscale Image",
  category: "images",
  description: "Grayscale Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["grayscale-image", "grayscale", "image", "images", "grayscale image"],
  component: PlannedView,
};

export default tool;
