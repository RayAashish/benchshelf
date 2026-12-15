import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Resize"} />;
}

export const tool: Tool = {
  id: "pdf-resize",
  name: "PDF Resize",
  category: "pdf",
  description: "PDF Resize is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-resize", "pdf", "resize", "pdf resize"],
  component: PlannedView,
};

export default tool;
