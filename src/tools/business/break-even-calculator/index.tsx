import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Break-even Calculator"} />;
}

export const tool: Tool = {
  id: "break-even-calculator",
  name: "Break-even Calculator",
  category: "business",
  description: "Break-even Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "break-even-calculator",
    "break",
    "even",
    "calculator",
    "business",
    "break-even calculator",
  ],
  component: PlannedView,
};

export default tool;
