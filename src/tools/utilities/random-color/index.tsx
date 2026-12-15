import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Random Color Generator"} />;
}

export const tool: Tool = {
  id: "random-color",
  name: "Random Color Generator",
  category: "utilities",
  description: "Random Color Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["random-color", "random", "color", "utilities", "random color generator"],
  component: PlannedView,
};

export default tool;
