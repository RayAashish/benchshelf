import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"GIF Frames"} />;
}

export const tool: Tool = {
  id: "gif-frames",
  name: "GIF Frames",
  category: "images",
  description: "GIF Frames is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["gif-frames", "gif", "frames", "images", "gif frames"],
  component: PlannedView,
};

export default tool;
