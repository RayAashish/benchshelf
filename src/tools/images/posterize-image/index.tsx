import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Posterize Image"} />;
}

export const tool: Tool = {
  id: "posterize-image",
  name: "Posterize Image",
  category: "images",
  description: "Posterize Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["posterize-image", "posterize", "image", "images", "posterize image"],
  component: PlannedView,
};

export default tool;
