import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Unit Price Comparison"} />;
}

export const tool: Tool = {
  id: "unit-price",
  name: "Unit Price Comparison",
  category: "utilities",
  description: "Unit Price Comparison is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["unit-price", "unit", "price", "utilities", "unit price comparison"],
  component: PlannedView,
};

export default tool;
