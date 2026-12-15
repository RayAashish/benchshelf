import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Compare"} />;
}

export const tool: Tool = {
  id: "pdf-compare",
  name: "PDF Compare",
  category: "pdf",
  description: "PDF Compare is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-compare", "pdf", "compare", "pdf compare"],
  component: PlannedView,
};

export default tool;
