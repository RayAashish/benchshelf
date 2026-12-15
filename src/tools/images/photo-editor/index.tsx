import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Photo Editor"} />;
}

export const tool: Tool = {
  id: "photo-editor",
  name: "Photo Editor",
  category: "images",
  description: "Photo Editor is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["photo-editor", "photo", "editor", "images", "photo editor"],
  component: PlannedView,
};

export default tool;
