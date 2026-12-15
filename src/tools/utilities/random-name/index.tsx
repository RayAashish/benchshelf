import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Random Name Generator"} />;
}

export const tool: Tool = {
  id: "random-name",
  name: "Random Name Generator",
  category: "utilities",
  description: "Random Name Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["random-name", "random", "name", "utilities", "random name generator"],
  component: PlannedView,
};

export default tool;
