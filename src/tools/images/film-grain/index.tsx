import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Film Grain"} />;
}

export const tool: Tool = {
  id: "film-grain",
  name: "Film Grain",
  category: "images",
  description: "Film Grain is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["film-grain", "film", "grain", "images", "film grain"],
  component: PlannedView,
};

export default tool;
