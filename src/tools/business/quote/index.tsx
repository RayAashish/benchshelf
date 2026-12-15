import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Quote Generator"} />;
}

export const tool: Tool = {
  id: "quote",
  name: "Quote Generator",
  category: "business",
  description: "Quote Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["quote", "business", "quote generator"],
  component: PlannedView,
};

export default tool;
