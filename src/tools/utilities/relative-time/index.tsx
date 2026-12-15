import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Relative Time"} />;
}

export const tool: Tool = {
  id: "relative-time",
  name: "Relative Time",
  category: "utilities",
  description: "Relative Time is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["relative-time", "relative", "time", "utilities", "relative time"],
  component: PlannedView,
};

export default tool;
