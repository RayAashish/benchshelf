import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Markdown to PDF"} />;
}

export const tool: Tool = {
  id: "markdown-to-pdf",
  name: "Markdown to PDF",
  category: "pdf",
  description: "Markdown to PDF is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["markdown-to-pdf", "markdown", "to", "pdf", "markdown to pdf"],
  component: PlannedView,
};

export default tool;
