import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Editor"} />;
}

export const tool: Tool = {
  id: "pdf-editor",
  name: "PDF Editor",
  category: "pdf",
  description: "PDF Editor is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-editor", "pdf", "editor", "pdf editor"],
  component: PlannedView,
};

export default tool;
