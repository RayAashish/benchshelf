import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Redact"} />;
}

export const tool: Tool = {
  id: "image-redact",
  name: "Image Redact",
  category: "images",
  description: "Image Redact is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-redact", "image", "redact", "images", "image redact"],
  component: PlannedView,
};

export default tool;
