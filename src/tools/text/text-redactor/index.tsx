import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Text Redactor"} />;
}

export const tool: Tool = {
  id: "text-redactor",
  name: "Text Redactor",
  category: "text",
  description: "Text Redactor is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["text-redactor", "text", "redactor", "text redactor"],
  component: PlannedView,
};

export default tool;
