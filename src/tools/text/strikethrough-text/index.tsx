import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Strikethrough Text"} />;
}

export const tool: Tool = {
  id: "strikethrough-text",
  name: "Strikethrough Text",
  category: "text",
  description: "Strikethrough Text is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["strikethrough-text", "strikethrough", "text", "strikethrough text"],
  component: PlannedView,
};

export default tool;
