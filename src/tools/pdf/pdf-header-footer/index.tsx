import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Header Footer"} />;
}

export const tool: Tool = {
  id: "pdf-header-footer",
  name: "PDF Header Footer",
  category: "pdf",
  description: "PDF Header Footer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-header-footer", "pdf", "header", "footer", "pdf header footer"],
  component: PlannedView,
};

export default tool;
