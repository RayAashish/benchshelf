import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Discount Calculator"} />;
}

export const tool: Tool = {
  id: "discount",
  name: "Discount Calculator",
  category: "business",
  description: "Discount Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["discount", "business", "discount calculator"],
  component: PlannedView,
};

export default tool;
