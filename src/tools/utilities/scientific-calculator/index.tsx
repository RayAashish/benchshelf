import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Scientific Calculator"} />;
}

export const tool: Tool = {
  id: "scientific-calculator",
  name: "Scientific Calculator",
  category: "utilities",
  description: "Scientific Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "scientific-calculator",
    "scientific",
    "calculator",
    "utilities",
    "scientific calculator",
  ],
  component: PlannedView,
};

export default tool;
