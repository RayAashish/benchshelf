import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Screenshot Studio"} />;
}

export const tool: Tool = {
  id: "screenshot-studio",
  name: "Screenshot Studio",
  category: "images",
  description: "Screenshot Studio is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["screenshot-studio", "screenshot", "studio", "images", "screenshot studio"],
  component: PlannedView,
};

export default tool;
