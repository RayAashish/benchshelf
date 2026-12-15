import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Aspect Ratio Calculator"} />;
}

export const tool: Tool = {
  id: "aspect-ratio",
  name: "Aspect Ratio Calculator",
  category: "utilities",
  description: "Aspect Ratio Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["aspect-ratio", "aspect", "ratio", "utilities", "aspect ratio calculator"],
  component: PlannedView,
};

export default tool;
