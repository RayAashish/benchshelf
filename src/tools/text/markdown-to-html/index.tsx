import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Markdown to HTML"} />;
}

export const tool: Tool = {
  id: "markdown-to-html",
  name: "Markdown to HTML",
  category: "text",
  description: "Markdown to HTML is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["markdown-to-html", "markdown", "to", "html", "text", "markdown to html"],
  component: PlannedView,
};

export default tool;
