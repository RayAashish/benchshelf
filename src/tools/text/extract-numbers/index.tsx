import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Extract Numbers"} />;
}

export const tool: Tool = {
  id: "extract-numbers",
  name: "Extract Numbers",
  category: "text",
  description: "Extract Numbers is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["extract-numbers", "extract", "numbers", "text", "extract numbers"],
  component: PlannedView,
};

export default tool;
