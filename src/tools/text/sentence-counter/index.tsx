import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Sentence Counter"} />;
}

export const tool: Tool = {
  id: "sentence-counter",
  name: "Sentence Counter",
  category: "text",
  description: "Sentence Counter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["sentence-counter", "sentence", "counter", "text", "sentence counter"],
  component: PlannedView,
};

export default tool;
