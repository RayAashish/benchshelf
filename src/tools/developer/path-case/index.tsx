import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Path Case"} />;
}

export const tool: Tool = {
  id: "path-case",
  name: "Path Case",
  category: "developer",
  description: "Path Case is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["path-case", "path", "case", "developer", "path case"],
  component: PlannedView,
};

export default tool;
