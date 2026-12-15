import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Rot13"} />;
}

export const tool: Tool = {
  id: "rot13",
  name: "Rot13",
  category: "developer",
  description: "Rot13 is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["rot13", "developer"],
  component: PlannedView,
};

export default tool;
