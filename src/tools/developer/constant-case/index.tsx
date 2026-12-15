import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Constant Case"} />;
}

export const tool: Tool = {
  id: "constant-case",
  name: "Constant Case",
  category: "developer",
  description: "Constant Case is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["constant-case", "constant", "case", "developer", "constant case"],
  component: PlannedView,
};

export default tool;
