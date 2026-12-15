import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Rule of 72"} />;
}

export const tool: Tool = {
  id: "rule-of-72",
  name: "Rule of 72",
  category: "utilities",
  description: "Rule of 72 is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["rule-of-72", "rule", "of", "72", "utilities", "rule of 72"],
  component: PlannedView,
};

export default tool;
