import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"UTM Link Builder"} />;
}

export const tool: Tool = {
  id: "utm-builder",
  name: "UTM Link Builder",
  category: "developer",
  description: "UTM Link Builder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["utm-builder", "utm", "builder", "developer", "utm link builder"],
  component: PlannedView,
};

export default tool;
