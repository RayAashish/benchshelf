import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Reverse Lines"} />;
}

export const tool: Tool = {
  id: "reverse-lines",
  name: "Reverse Lines",
  category: "text",
  description: "Reverse Lines is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["reverse-lines", "reverse", "lines", "text", "reverse lines"],
  component: PlannedView,
};

export default tool;
