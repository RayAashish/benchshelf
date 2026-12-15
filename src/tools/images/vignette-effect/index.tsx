import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Vignette Effect"} />;
}

export const tool: Tool = {
  id: "vignette-effect",
  name: "Vignette Effect",
  category: "images",
  description: "Vignette Effect is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["vignette-effect", "vignette", "effect", "images", "vignette effect"],
  component: PlannedView,
};

export default tool;
