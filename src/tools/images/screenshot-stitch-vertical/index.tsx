import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Screenshot Stitch Vertical"} />;
}

export const tool: Tool = {
  id: "screenshot-stitch-vertical",
  name: "Screenshot Stitch Vertical",
  category: "images",
  description: "Screenshot Stitch Vertical is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "screenshot-stitch-vertical",
    "screenshot",
    "stitch",
    "vertical",
    "images",
    "screenshot stitch vertical",
  ],
  component: PlannedView,
};

export default tool;
