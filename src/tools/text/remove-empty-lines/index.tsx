import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Remove Empty Lines"} />;
}

export const tool: Tool = {
  id: "remove-empty-lines",
  name: "Remove Empty Lines",
  category: "text",
  description: "Remove Empty Lines is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["remove-empty-lines", "remove", "empty", "lines", "text", "remove empty lines"],
  component: PlannedView,
};

export default tool;
