import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Emboss Image"} />;
}

export const tool: Tool = {
  id: "emboss-image",
  name: "Emboss Image",
  category: "images",
  description: "Emboss Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["emboss-image", "emboss", "image", "images", "emboss image"],
  component: PlannedView,
};

export default tool;
