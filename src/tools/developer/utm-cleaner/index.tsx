import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"UTM Cleaner"} />;
}

export const tool: Tool = {
  id: "utm-cleaner",
  name: "UTM Cleaner",
  category: "developer",
  description: "UTM Cleaner is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["utm-cleaner", "utm", "cleaner", "developer", "utm cleaner"],
  component: PlannedView,
};

export default tool;
