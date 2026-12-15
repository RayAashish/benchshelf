import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"GIF To PNG"} />;
}

export const tool: Tool = {
  id: "gif-to-png",
  name: "GIF To PNG",
  category: "images",
  description: "GIF To PNG is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["gif-to-png", "gif", "to", "png", "images", "gif to png"],
  component: PlannedView,
};

export default tool;
