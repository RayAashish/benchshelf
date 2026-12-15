import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"White / Pink / Brown Noise"} />;
}

export const tool: Tool = {
  id: "noise-generator",
  name: "White / Pink / Brown Noise",
  category: "utilities",
  description: "White / Pink / Brown Noise is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["noise-generator", "noise", "generator", "utilities", "white / pink / brown noise"],
  component: PlannedView,
};

export default tool;
