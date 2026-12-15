import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Character Counter"} />;
}

export const tool: Tool = {
  id: "character-counter",
  name: "Character Counter",
  category: "text",
  description: "Character Counter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["character-counter", "character", "counter", "text", "character counter"],
  component: PlannedView,
};

export default tool;
