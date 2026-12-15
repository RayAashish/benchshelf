import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Random String Generator"} />;
}

export const tool: Tool = {
  id: "random-string",
  name: "Random String Generator",
  category: "developer",
  description: "Random String Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["random-string", "random", "string", "developer", "random string generator"],
  component: PlannedView,
};

export default tool;
