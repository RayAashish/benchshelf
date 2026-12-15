import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Profit Margin Calculator"} />;
}

export const tool: Tool = {
  id: "profit-margin",
  name: "Profit Margin Calculator",
  category: "business",
  description: "Profit Margin Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["profit-margin", "profit", "margin", "business", "profit margin calculator"],
  component: PlannedView,
};

export default tool;
