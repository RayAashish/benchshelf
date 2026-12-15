import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PowerPoint to PDF"} />;
}

export const tool: Tool = {
  id: "pptx-to-pdf",
  name: "PowerPoint to PDF",
  category: "pdf",
  description: "PowerPoint to PDF is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pptx-to-pdf", "pptx", "to", "pdf", "powerpoint to pdf"],
  component: PlannedView,
};

export default tool;
