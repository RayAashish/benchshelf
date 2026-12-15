import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Strip HTML Tags"} />;
}

export const tool: Tool = {
  id: "strip-html-tags",
  name: "Strip HTML Tags",
  category: "text",
  description: "Strip HTML Tags is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["strip-html-tags", "strip", "html", "tags", "text", "strip html tags"],
  component: PlannedView,
};

export default tool;
