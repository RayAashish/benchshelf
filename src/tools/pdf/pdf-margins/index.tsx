import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Margins"} />;
}

export const tool: Tool = {
  id: "pdf-margins",
  name: "PDF Margins",
  category: "pdf",
  description: "PDF Margins is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-margins", "pdf", "margins", "pdf margins"],
  component: PlannedView,
};

export default tool;
