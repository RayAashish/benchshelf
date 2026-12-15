import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Protect"} />;
}

export const tool: Tool = {
  id: "pdf-protect",
  name: "PDF Protect",
  category: "pdf",
  description: "PDF Protect is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-protect", "pdf", "protect", "pdf protect"],
  component: PlannedView,
};

export default tool;
