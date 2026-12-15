import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Color Blindness"} />;
}

export const tool: Tool = {
  id: "image-color-blindness",
  name: "Image Color Blindness",
  category: "images",
  description: "Image Color Blindness is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "image-color-blindness",
    "image",
    "color",
    "blindness",
    "images",
    "image color blindness",
  ],
  component: PlannedView,
};

export default tool;
