import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Purchase Order Generator"} />;
}

export const tool: Tool = {
  id: "purchase-order",
  name: "Purchase Order Generator",
  category: "business",
  description: "Purchase Order Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["purchase-order", "purchase", "order", "business", "purchase order generator"],
  component: PlannedView,
};

export default tool;
