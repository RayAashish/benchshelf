import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Markdown Toc"} />;
}

export const tool: Tool = {
  id: "markdown-toc",
  name: "Markdown Toc",
  category: "text",
  description: "Markdown Toc is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["markdown-toc", "markdown", "toc", "text", "markdown toc"],
  component: PlannedView,
};

export default tool;
