import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"URL Parser"} />;
}

export const tool: Tool = {
  id: "url-parser",
  name: "URL Parser",
  category: "developer",
  description: "URL Parser is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["url-parser", "url", "parser", "developer", "url parser"],
  component: PlannedView,
};

export default tool;
