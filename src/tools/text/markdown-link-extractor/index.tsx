import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Markdown Link Extractor"} />;
}

export const tool: Tool = {
  id: "markdown-link-extractor",
  name: "Markdown Link Extractor",
  category: "text",
  description: "Markdown Link Extractor is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "markdown-link-extractor",
    "markdown",
    "link",
    "extractor",
    "text",
    "markdown link extractor",
  ],
  component: PlannedView,
};

export default tool;
