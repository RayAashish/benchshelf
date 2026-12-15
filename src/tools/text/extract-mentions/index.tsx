import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Extract Mentions"} />;
}

export const tool: Tool = {
  id: "extract-mentions",
  name: "Extract Mentions",
  category: "text",
  description: "Extract Mentions is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["extract-mentions", "extract", "mentions", "text", "extract mentions"],
  component: PlannedView,
};

export default tool;
