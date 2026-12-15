import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Page Counter"} />;
}

export const tool: Tool = {
  id: "pdf-page-counter",
  name: "PDF Page Counter",
  category: "pdf",
  description: "PDF Page Counter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-page-counter", "pdf", "page", "counter", "pdf page counter"],
  component: PlannedView,
};

export default tool;
