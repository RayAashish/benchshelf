import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Attachments"} />;
}

export const tool: Tool = {
  id: "pdf-attachments",
  name: "PDF Attachments",
  category: "pdf",
  description: "PDF Attachments is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-attachments", "pdf", "attachments", "pdf attachments"],
  component: PlannedView,
};

export default tool;
