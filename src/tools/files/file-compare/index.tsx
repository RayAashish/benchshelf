import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"File Compare"} />;
}

export const tool: Tool = {
  id: "file-compare",
  name: "File Compare",
  category: "files",
  description: "File Compare is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["file-compare", "file", "compare", "files", "file compare"],
  component: PlannedView,
};

export default tool;
