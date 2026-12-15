import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Stopwatch"} />;
}

export const tool: Tool = {
  id: "stopwatch",
  name: "Stopwatch",
  category: "utilities",
  description: "Stopwatch is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["stopwatch", "utilities"],
  component: PlannedView,
};

export default tool;
