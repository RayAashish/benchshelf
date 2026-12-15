import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Line Numbers"} />;
}

export const tool: Tool = {
  id: "line-numbers",
  name: "Line Numbers",
  category: "text",
  description: "Line Numbers is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["line-numbers", "line", "numbers", "text", "line numbers"],
  component: PlannedView,
};

export default tool;
