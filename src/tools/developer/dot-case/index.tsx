import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Dot Case"} />;
}

export const tool: Tool = {
  id: "dot-case",
  name: "Dot Case",
  category: "developer",
  description: "Dot Case is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["dot-case", "dot", "case", "developer", "dot case"],
  component: PlannedView,
};

export default tool;
