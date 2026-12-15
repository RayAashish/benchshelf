import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"URL Cleaner"} />;
}

export const tool: Tool = {
  id: "url-cleaner",
  name: "URL Cleaner",
  category: "developer",
  description: "URL Cleaner is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["url-cleaner", "url", "cleaner", "developer", "url cleaner"],
  component: PlannedView,
};

export default tool;
