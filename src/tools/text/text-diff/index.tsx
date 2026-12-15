import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Text Diff"} />;
}

export const tool: Tool = {
  id: "text-diff",
  name: "Text Diff",
  category: "text",
  description: "Text Diff is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["text-diff", "text", "diff", "text diff"],
  component: PlannedView,
};

export default tool;
