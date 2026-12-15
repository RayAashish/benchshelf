import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Duplicate File Finder"} />;
}

export const tool: Tool = {
  id: "duplicate-files",
  name: "Duplicate File Finder",
  category: "files",
  description: "Duplicate File Finder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["duplicate-files", "duplicate", "files", "duplicate file finder"],
  component: PlannedView,
};

export default tool;
