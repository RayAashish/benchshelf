import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"HTML to Markdown"} />;
}

export const tool: Tool = {
  id: "html-to-markdown",
  name: "HTML to Markdown",
  category: "text",
  description: "HTML to Markdown is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["html-to-markdown", "html", "to", "markdown", "text", "html to markdown"],
  component: PlannedView,
};

export default tool;
