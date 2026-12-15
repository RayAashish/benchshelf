import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSS Shadow"} />;
}

export const tool: Tool = {
  id: "css-shadow",
  name: "CSS Shadow",
  category: "design",
  description: "CSS Shadow is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["css-shadow", "css", "shadow", "design", "css shadow"],
  component: PlannedView,
};

export default tool;
