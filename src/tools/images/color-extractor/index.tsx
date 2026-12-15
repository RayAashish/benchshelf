import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Color Extractor"} />;
}

export const tool: Tool = {
  id: "color-extractor",
  name: "Color Extractor",
  category: "images",
  description: "Color Extractor is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["color-extractor", "color", "extractor", "images", "color extractor"],
  component: PlannedView,
};

export default tool;
