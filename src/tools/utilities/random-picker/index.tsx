import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Random Picker"} />;
}

export const tool: Tool = {
  id: "random-picker",
  name: "Random Picker",
  category: "utilities",
  description: "Random Picker is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["random-picker", "random", "picker", "utilities", "random picker"],
  component: PlannedView,
};

export default tool;
