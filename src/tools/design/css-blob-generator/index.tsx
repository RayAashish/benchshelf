import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSS Blob Generator"} />;
}

export const tool: Tool = {
  id: "css-blob-generator",
  name: "CSS Blob Generator",
  category: "design",
  description: "CSS Blob Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["css-blob-generator", "css", "blob", "generator", "design", "css blob generator"],
  component: PlannedView,
};

export default tool;
