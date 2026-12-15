import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Packing Slip"} />;
}

export const tool: Tool = {
  id: "packing-slip",
  name: "Packing Slip",
  category: "business",
  description: "Packing Slip is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["packing-slip", "packing", "slip", "business", "packing slip"],
  component: PlannedView,
};

export default tool;
