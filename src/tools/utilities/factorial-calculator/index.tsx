import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Factorial Calculator"} />;
}

export const tool: Tool = {
  id: "factorial-calculator",
  name: "Factorial Calculator",
  category: "utilities",
  description: "Factorial Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "factorial-calculator",
    "factorial",
    "calculator",
    "utilities",
    "factorial calculator",
  ],
  component: PlannedView,
};

export default tool;
