import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Screenshot"} />;
}

export const tool: Tool = {
  id: "pdf-screenshot",
  name: "PDF Screenshot",
  category: "pdf",
  description: "PDF Screenshot is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-screenshot", "pdf", "screenshot", "pdf screenshot"],
  component: PlannedView,
};

export default tool;
