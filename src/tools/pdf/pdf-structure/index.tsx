import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Structure"} />;
}

export const tool: Tool = {
  id: "pdf-structure",
  name: "PDF Structure",
  category: "pdf",
  description: "PDF Structure is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-structure", "pdf", "structure", "pdf structure"],
  component: PlannedView,
};

export default tool;
