import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Text To PDF"} />;
}

export const tool: Tool = {
  id: "text-to-pdf",
  name: "Text To PDF",
  category: "pdf",
  description: "Text To PDF is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["text-to-pdf", "text", "to", "pdf", "text to pdf"],
  component: PlannedView,
};

export default tool;
