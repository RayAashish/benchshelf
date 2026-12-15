import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Delete PDF Pages"} />;
}

export const tool: Tool = {
  id: "pdf-delete-pages",
  name: "Delete PDF Pages",
  category: "pdf",
  description: "Delete PDF Pages is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-delete-pages", "pdf", "delete", "pages", "delete pdf pages"],
  component: PlannedView,
};

export default tool;
