import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Remove White Background"} />;
}

export const tool: Tool = {
  id: "remove-white-background",
  name: "Remove White Background",
  category: "images",
  description: "Remove White Background is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "remove-white-background",
    "remove",
    "white",
    "background",
    "images",
    "remove white background",
  ],
  component: PlannedView,
};

export default tool;
