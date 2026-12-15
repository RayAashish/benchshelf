import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Reorder"} />;
}

export const tool: Tool = {
  id: "pdf-reorder",
  name: "PDF Reorder",
  category: "pdf",
  description: "PDF Reorder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-reorder", "pdf", "reorder", "pdf reorder"],
  component: PlannedView,
};

export default tool;
