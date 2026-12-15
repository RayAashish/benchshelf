import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Regex Escape"} />;
}

export const tool: Tool = {
  id: "regex-escape",
  name: "Regex Escape",
  category: "developer",
  description: "Regex Escape is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["regex-escape", "regex", "escape", "developer", "regex escape"],
  component: PlannedView,
};

export default tool;
