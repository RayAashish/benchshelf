import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Color Space"} />;
}

export const tool: Tool = {
  id: "pdf-color-space",
  name: "PDF Color Space",
  category: "pdf",
  description: "PDF Color Space is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-color-space", "pdf", "color", "space", "pdf color space"],
  component: PlannedView,
};

export default tool;
