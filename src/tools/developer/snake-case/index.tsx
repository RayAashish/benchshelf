import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Snake Case"} />;
}

export const tool: Tool = {
  id: "snake-case",
  name: "Snake Case",
  category: "developer",
  description: "Snake Case is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["snake-case", "snake", "case", "developer", "snake case"],
  component: PlannedView,
};

export default tool;
