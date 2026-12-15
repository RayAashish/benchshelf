import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Page Dimensions"} />;
}

export const tool: Tool = {
  id: "pdf-page-dimensions",
  name: "PDF Page Dimensions",
  category: "pdf",
  description: "PDF Page Dimensions is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-page-dimensions", "pdf", "page", "dimensions", "pdf page dimensions"],
  component: PlannedView,
};

export default tool;
