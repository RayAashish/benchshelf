import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Key Pair Generator"} />;
}

export const tool: Tool = {
  id: "key-pair-generator",
  name: "Key Pair Generator",
  category: "developer",
  description: "Key Pair Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["key-pair-generator", "key", "pair", "generator", "developer", "key pair generator"],
  component: PlannedView,
};

export default tool;
