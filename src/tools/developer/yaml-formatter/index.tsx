import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"YAML Formatter"} />;
}

export const tool: Tool = {
  id: "yaml-formatter",
  name: "YAML Formatter",
  category: "developer",
  description: "YAML Formatter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["yaml-formatter", "yaml", "formatter", "developer", "yaml formatter"],
  component: PlannedView,
};

export default tool;
