import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"HTML to PDF"} />;
}

export const tool: Tool = {
  id: "html-to-pdf",
  name: "HTML to PDF",
  category: "pdf",
  description: "HTML to PDF is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["html-to-pdf", "html", "to", "pdf", "html to pdf"],
  component: PlannedView,
};

export default tool;
