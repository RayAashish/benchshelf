import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"WebP To PNG"} />;
}

export const tool: Tool = {
  id: "webp-to-png",
  name: "WebP To PNG",
  category: "images",
  description: "WebP To PNG is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["webp-to-png", "webp", "to", "png", "images", "webp to png"],
  component: PlannedView,
};

export default tool;
