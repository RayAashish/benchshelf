import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF To HTML"} />;
}

export const tool: Tool = {
  id: "pdf-to-html",
  name: "PDF To HTML",
  category: "pdf",
  description: "PDF To HTML is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-to-html", "pdf", "to", "html", "pdf to html"],
  component: PlannedView,
};

export default tool;
