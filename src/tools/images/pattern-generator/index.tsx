import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Pattern Generator"} />;
}

export const tool: Tool = {
  id: "pattern-generator",
  name: "Pattern Generator",
  category: "images",
  description: "Pattern Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pattern-generator", "pattern", "generator", "images", "pattern generator"],
  component: PlannedView,
};

export default tool;
