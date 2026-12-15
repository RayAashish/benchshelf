import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Palette Generator"} />;
}

export const tool: Tool = {
  id: "palette-generator",
  name: "Palette Generator",
  category: "design",
  description: "Palette Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["palette-generator", "palette", "generator", "design", "palette generator"],
  component: PlannedView,
};

export default tool;
