import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Freelance Rate Calculator"} />;
}

export const tool: Tool = {
  id: "freelance-rate-calculator",
  name: "Freelance Rate Calculator",
  category: "utilities",
  description: "Freelance Rate Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "freelance-rate-calculator",
    "freelance",
    "rate",
    "calculator",
    "utilities",
    "freelance rate calculator",
  ],
  component: PlannedView,
};

export default tool;
