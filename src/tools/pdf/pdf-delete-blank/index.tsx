import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Delete Blank"} />;
}

export const tool: Tool = {
  id: "pdf-delete-blank",
  name: "PDF Delete Blank",
  category: "pdf",
  description: "PDF Delete Blank is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-delete-blank", "pdf", "delete", "blank", "pdf delete blank"],
  component: PlannedView,
};

export default tool;
