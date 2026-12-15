import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Watermark"} />;
}

export const tool: Tool = {
  id: "image-watermark",
  name: "Image Watermark",
  category: "images",
  description: "Image Watermark is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-watermark", "image", "watermark", "images", "image watermark"],
  component: PlannedView,
};

export default tool;
