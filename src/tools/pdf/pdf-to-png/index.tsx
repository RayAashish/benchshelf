import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF To PNG"} />;
}

export const tool: Tool = {
  id: "pdf-to-png",
  name: "PDF To PNG",
  category: "pdf",
  description: "PDF To PNG is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-to-png", "pdf", "to", "png", "pdf to png"],
  component: PlannedView,
};

export default tool;
