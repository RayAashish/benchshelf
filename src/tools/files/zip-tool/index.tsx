import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"ZIP Extractor"} />;
}

export const tool: Tool = {
  id: "zip-tool",
  name: "ZIP Extractor",
  category: "files",
  description: "ZIP Extractor is planned for a future release of Benchshelf.",
  status: "planned",
  aliasOf: "zip-extract",
  keywords: ["zip-tool", "zip", "tool", "files", "zip extractor"],
  component: PlannedView,
};

export default tool;
