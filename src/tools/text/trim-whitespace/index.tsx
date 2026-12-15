import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Trim Whitespace"} />;
}

export const tool: Tool = {
  id: "trim-whitespace",
  name: "Trim Whitespace",
  category: "text",
  description: "Trim Whitespace is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["trim-whitespace", "trim", "whitespace", "text", "trim whitespace"],
  component: PlannedView,
};

export default tool;
