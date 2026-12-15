import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Caption Formatter"} />;
}

export const tool: Tool = {
  id: "caption-formatter",
  name: "Caption Formatter",
  category: "social",
  description: "Caption Formatter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["caption-formatter", "caption", "formatter", "social", "caption formatter"],
  component: PlannedView,
};

export default tool;
