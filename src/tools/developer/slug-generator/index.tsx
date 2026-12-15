import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Slug Generator"} />;
}

export const tool: Tool = {
  id: "slug-generator",
  name: "Slug Generator",
  category: "developer",
  description: "Slug Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["slug-generator", "slug", "generator", "developer", "slug generator"],
  component: PlannedView,
};

export default tool;
