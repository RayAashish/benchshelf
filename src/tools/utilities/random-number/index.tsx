import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Random Number Generator"} />;
}

export const tool: Tool = {
  id: "random-number",
  name: "Random Number Generator",
  category: "utilities",
  description: "Random Number Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["random-number", "random", "number", "utilities", "random number generator"],
  component: PlannedView,
};

export default tool;
