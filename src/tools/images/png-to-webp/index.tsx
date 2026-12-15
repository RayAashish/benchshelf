import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PNG To WebP"} />;
}

export const tool: Tool = {
  id: "png-to-webp",
  name: "PNG To WebP",
  category: "images",
  description: "PNG To WebP is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["png-to-webp", "png", "to", "webp", "images", "png to webp"],
  component: PlannedView,
};

export default tool;
