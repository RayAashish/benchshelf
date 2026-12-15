import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Text Cleaner"} />;
}

export const tool: Tool = {
  id: "text-cleaner",
  name: "Text Cleaner",
  category: "text",
  description: "Text Cleaner is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["text-cleaner", "text", "cleaner", "text cleaner"],
  component: PlannedView,
};

export default tool;
