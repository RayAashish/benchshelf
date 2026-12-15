import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Page Numbers"} />;
}

export const tool: Tool = {
  id: "pdf-page-numbers",
  name: "PDF Page Numbers",
  category: "pdf",
  description: "PDF Page Numbers is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-page-numbers", "pdf", "page", "numbers", "pdf page numbers"],
  component: PlannedView,
};

export default tool;
