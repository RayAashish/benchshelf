import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Code To Image"} />;
}

export const tool: Tool = {
  id: "code-to-image",
  name: "Code To Image",
  category: "developer",
  description: "Code To Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["code-to-image", "code", "to", "image", "developer", "code to image"],
  component: PlannedView,
};

export default tool;
