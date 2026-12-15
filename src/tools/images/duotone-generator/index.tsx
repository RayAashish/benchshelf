import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Duotone Generator"} />;
}

export const tool: Tool = {
  id: "duotone-generator",
  name: "Duotone Generator",
  category: "images",
  description: "Duotone Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["duotone-generator", "duotone", "generator", "images", "duotone generator"],
  component: PlannedView,
};

export default tool;
