import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Browser Mockup"} />;
}

export const tool: Tool = {
  id: "browser-mockup",
  name: "Browser Mockup",
  category: "images",
  description: "Browser Mockup is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["browser-mockup", "browser", "mockup", "images", "browser mockup"],
  component: PlannedView,
};

export default tool;
