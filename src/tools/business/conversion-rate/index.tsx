import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Conversion Rate Calculator"} />;
}

export const tool: Tool = {
  id: "conversion-rate",
  name: "Conversion Rate Calculator",
  category: "business",
  description: "Conversion Rate Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["conversion-rate", "conversion", "rate", "business", "conversion rate calculator"],
  component: PlannedView,
};

export default tool;
