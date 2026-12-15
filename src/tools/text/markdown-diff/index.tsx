import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Markdown Diff"} />;
}

export const tool: Tool = {
  id: "markdown-diff",
  name: "Markdown Diff",
  category: "text",
  description: "Markdown Diff is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["markdown-diff", "markdown", "diff", "text", "markdown diff"],
  component: PlannedView,
};

export default tool;
