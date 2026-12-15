import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Bubble Text"} />;
}

export const tool: Tool = {
  id: "bubble-text",
  name: "Bubble Text",
  category: "text",
  description: "Bubble Text is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["bubble-text", "bubble", "text", "bubble text"],
  component: PlannedView,
};

export default tool;
