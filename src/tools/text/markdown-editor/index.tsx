import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Markdown Editor"} />;
}

export const tool: Tool = {
  id: "markdown-editor",
  name: "Markdown Editor",
  category: "text",
  description: "Markdown Editor is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["markdown-editor", "markdown", "editor", "text", "markdown editor"],
  component: PlannedView,
};

export default tool;
