import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"File Inspector"} />;
}

export const tool: Tool = {
  id: "file-info",
  name: "File Inspector",
  category: "files",
  description: "File Inspector is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["file-info", "file", "info", "files", "file inspector"],
  component: PlannedView,
};

export default tool;
