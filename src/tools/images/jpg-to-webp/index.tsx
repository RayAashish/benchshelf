import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JPG To WebP"} />;
}

export const tool: Tool = {
  id: "jpg-to-webp",
  name: "JPG To WebP",
  category: "images",
  description: "JPG To WebP is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["jpg-to-webp", "jpg", "to", "webp", "images", "jpg to webp"],
  component: PlannedView,
};

export default tool;
