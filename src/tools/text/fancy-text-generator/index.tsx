import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Fancy Text Generator"} />;
}

export const tool: Tool = {
  id: "fancy-text-generator",
  name: "Fancy Text Generator",
  category: "text",
  description: "Fancy Text Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["fancy-text-generator", "fancy", "text", "generator", "fancy text generator"],
  component: PlannedView,
};

export default tool;
