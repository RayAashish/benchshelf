import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"AVIF To PNG"} />;
}

export const tool: Tool = {
  id: "avif-to-png",
  name: "AVIF To PNG",
  category: "images",
  description: "AVIF To PNG is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["avif-to-png", "avif", "to", "png", "images", "avif to png"],
  component: PlannedView,
};

export default tool;
