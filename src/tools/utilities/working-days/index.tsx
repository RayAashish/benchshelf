import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Working Days Calculator"} />;
}

export const tool: Tool = {
  id: "working-days",
  name: "Working Days Calculator",
  category: "utilities",
  description: "Working Days Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["working-days", "working", "days", "utilities", "working days calculator"],
  component: PlannedView,
};

export default tool;
