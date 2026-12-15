import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Crop"} />;
}

export const tool: Tool = {
  id: "pdf-crop",
  name: "PDF Crop",
  category: "pdf",
  description: "PDF Crop is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-crop", "pdf", "crop", "pdf crop"],
  component: PlannedView,
};

export default tool;
