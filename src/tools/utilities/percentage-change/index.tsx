import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Percentage Change"} />;
}

export const tool: Tool = {
  id: "percentage-change",
  name: "Percentage Change",
  category: "utilities",
  description: "Percentage Change is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["percentage-change", "percentage", "change", "utilities", "percentage change"],
  component: PlannedView,
};

export default tool;
