import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Regex Patterns"} />;
}

export const tool: Tool = {
  id: "regex-library",
  name: "Regex Patterns",
  category: "developer",
  description: "Regex Patterns is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["regex-library", "regex", "library", "developer", "regex patterns"],
  component: PlannedView,
};

export default tool;
