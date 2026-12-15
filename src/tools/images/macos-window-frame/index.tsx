import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"macOS Window Frame"} />;
}

export const tool: Tool = {
  id: "macos-window-frame",
  name: "macOS Window Frame",
  category: "images",
  description: "macOS Window Frame is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["macos-window-frame", "macos", "window", "frame", "images", "macos window frame"],
  component: PlannedView,
};

export default tool;
