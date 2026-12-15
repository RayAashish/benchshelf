import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Browser Info"} />;
}

export const tool: Tool = {
  id: "browser-info",
  name: "Browser Info",
  category: "developer",
  description: "Browser Info is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["browser-info", "browser", "info", "developer", "browser info"],
  component: PlannedView,
};

export default tool;
