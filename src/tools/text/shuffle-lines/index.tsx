import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Shuffle Lines"} />;
}

export const tool: Tool = {
  id: "shuffle-lines",
  name: "Shuffle Lines",
  category: "text",
  description: "Shuffle Lines is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["shuffle-lines", "shuffle", "lines", "text", "shuffle lines"],
  component: PlannedView,
};

export default tool;
