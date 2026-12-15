import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF To JPG"} />;
}

export const tool: Tool = {
  id: "pdf-to-jpg",
  name: "PDF To JPG",
  category: "pdf",
  description: "PDF To JPG is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-to-jpg", "pdf", "to", "jpg", "pdf to jpg"],
  component: PlannedView,
};

export default tool;
