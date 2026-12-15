import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Organizer"} />;
}

export const tool: Tool = {
  id: "pdf-organizer",
  name: "PDF Organizer",
  category: "pdf",
  description: "PDF Organizer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-organizer", "pdf", "organizer", "pdf organizer"],
  component: PlannedView,
};

export default tool;
