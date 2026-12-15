import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Markdown Formatter"} />;
}

export const tool: Tool = {
  id: "markdown-formatter",
  name: "Markdown Formatter",
  category: "text",
  description: "Markdown Formatter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["markdown-formatter", "markdown", "formatter", "text", "markdown formatter"],
  component: PlannedView,
};

export default tool;
