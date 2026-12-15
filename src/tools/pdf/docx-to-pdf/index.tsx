import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Word to PDF"} />;
}

export const tool: Tool = {
  id: "docx-to-pdf",
  name: "Word to PDF",
  category: "pdf",
  description: "Word to PDF is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["docx-to-pdf", "docx", "to", "pdf", "word to pdf"],
  component: PlannedView,
};

export default tool;
