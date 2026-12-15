import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Windows Window Frame"} />;
}

export const tool: Tool = {
  id: "windows-window-frame",
  name: "Windows Window Frame",
  category: "images",
  description: "Windows Window Frame is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "windows-window-frame",
    "windows",
    "window",
    "frame",
    "images",
    "windows window frame",
  ],
  component: PlannedView,
};

export default tool;
