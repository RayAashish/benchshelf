import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"App Icon Generator"} />;
}

export const tool: Tool = {
  id: "app-icon-generator",
  name: "App Icon Generator",
  category: "images",
  description: "App Icon Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["app-icon-generator", "app", "icon", "generator", "images", "app icon generator"],
  component: PlannedView,
};

export default tool;
