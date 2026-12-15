import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Lowercase"} />;
}

export const tool: Tool = {
  id: "lowercase",
  name: "Lowercase",
  category: "developer",
  description: "Lowercase is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["lowercase", "developer"],
  component: PlannedView,
};

export default tool;
