import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Colorize Image"} />;
}

export const tool: Tool = {
  id: "colorize-image",
  name: "Colorize Image",
  category: "images",
  description: "Colorize Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["colorize-image", "colorize", "image", "images", "colorize image"],
  component: PlannedView,
};

export default tool;
