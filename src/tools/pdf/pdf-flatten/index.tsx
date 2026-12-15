import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Flatten"} />;
}

export const tool: Tool = {
  id: "pdf-flatten",
  name: "PDF Flatten",
  category: "pdf",
  description: "PDF Flatten is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-flatten", "pdf", "flatten", "pdf flatten"],
  component: PlannedView,
};

export default tool;
