import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Solarize Image"} />;
}

export const tool: Tool = {
  id: "solarize-image",
  name: "Solarize Image",
  category: "images",
  description: "Solarize Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["solarize-image", "solarize", "image", "images", "solarize image"],
  component: PlannedView,
};

export default tool;
