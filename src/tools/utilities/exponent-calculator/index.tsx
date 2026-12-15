import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Exponent & Root Calculator"} />;
}

export const tool: Tool = {
  id: "exponent-calculator",
  name: "Exponent & Root Calculator",
  category: "utilities",
  description: "Exponent & Root Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "exponent-calculator",
    "exponent",
    "calculator",
    "utilities",
    "exponent & root calculator",
  ],
  component: PlannedView,
};

export default tool;
