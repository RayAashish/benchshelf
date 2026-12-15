import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Commission Calculator"} />;
}

export const tool: Tool = {
  id: "commission-calculator",
  name: "Commission Calculator",
  category: "business",
  description: "Commission Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "commission-calculator",
    "commission",
    "calculator",
    "business",
    "commission calculator",
  ],
  component: PlannedView,
};

export default tool;
