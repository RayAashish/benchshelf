import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Duplicate"} />;
}

export const tool: Tool = {
  id: "pdf-duplicate",
  name: "PDF Duplicate",
  category: "pdf",
  description: "PDF Duplicate is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-duplicate", "pdf", "duplicate", "pdf duplicate"],
  component: PlannedView,
};

export default tool;
