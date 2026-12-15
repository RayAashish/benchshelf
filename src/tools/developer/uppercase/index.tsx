import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Uppercase"} />;
}

export const tool: Tool = {
  id: "uppercase",
  name: "Uppercase",
  category: "developer",
  description: "Uppercase is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["uppercase", "developer"],
  component: PlannedView,
};

export default tool;
