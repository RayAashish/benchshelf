import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Presentation"} />;
}

export const tool: Tool = {
  id: "pdf-presentation",
  name: "PDF Presentation",
  category: "pdf",
  description: "PDF Presentation is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-presentation", "pdf", "presentation", "pdf presentation"],
  component: PlannedView,
};

export default tool;
