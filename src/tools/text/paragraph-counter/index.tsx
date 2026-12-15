import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Paragraph Counter"} />;
}

export const tool: Tool = {
  id: "paragraph-counter",
  name: "Paragraph Counter",
  category: "text",
  description: "Paragraph Counter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["paragraph-counter", "paragraph", "counter", "text", "paragraph counter"],
  component: PlannedView,
};

export default tool;
