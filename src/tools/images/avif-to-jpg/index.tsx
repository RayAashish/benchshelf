import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"AVIF To JPG"} />;
}

export const tool: Tool = {
  id: "avif-to-jpg",
  name: "AVIF To JPG",
  category: "images",
  description: "AVIF To JPG is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["avif-to-jpg", "avif", "to", "jpg", "images", "avif to jpg"],
  component: PlannedView,
};

export default tool;
