import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Word Counter"} />;
}

export const tool: Tool = {
  id: "pdf-word-counter",
  name: "PDF Word Counter",
  category: "pdf",
  description: "PDF Word Counter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-word-counter", "pdf", "word", "counter", "pdf word counter"],
  component: PlannedView,
};

export default tool;
