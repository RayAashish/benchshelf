import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Remove Background"} />;
}

export const tool: Tool = {
  id: "remove-background",
  name: "Remove Background",
  category: "images",
  description: "Remove Background is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["remove-background", "remove", "background", "images", "remove background"],
  component: PlannedView,
};

export default tool;
