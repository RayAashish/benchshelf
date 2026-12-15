import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Screenshot Stitch Horizontal"} />;
}

export const tool: Tool = {
  id: "screenshot-stitch-horizontal",
  name: "Screenshot Stitch Horizontal",
  category: "images",
  description: "Screenshot Stitch Horizontal is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "screenshot-stitch-horizontal",
    "screenshot",
    "stitch",
    "horizontal",
    "images",
    "screenshot stitch horizontal",
  ],
  component: PlannedView,
};

export default tool;
