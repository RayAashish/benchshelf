import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"GIF Maker"} />;
}

export const tool: Tool = {
  id: "gif-maker",
  name: "GIF Maker",
  category: "images",
  description: "GIF Maker is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["gif-maker", "gif", "maker", "images", "gif maker"],
  component: PlannedView,
};

export default tool;
