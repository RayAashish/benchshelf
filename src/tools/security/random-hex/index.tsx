import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Random Hex Generator"} />;
}

export const tool: Tool = {
  id: "random-hex",
  name: "Random Hex Generator",
  category: "security",
  description: "Random Hex Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["random-hex", "random", "hex", "security", "random hex generator"],
  component: PlannedView,
};

export default tool;
