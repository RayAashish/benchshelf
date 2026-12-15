import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Folder Overview"} />;
}

export const tool: Tool = {
  id: "folder-inspector",
  name: "Folder Overview",
  category: "files",
  description: "Folder Overview is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["folder-inspector", "folder", "inspector", "files", "folder overview"],
  component: PlannedView,
};

export default tool;
