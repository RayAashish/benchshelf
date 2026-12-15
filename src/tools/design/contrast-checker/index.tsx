import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Contrast Checker"} />;
}

export const tool: Tool = {
  id: "contrast-checker",
  name: "Contrast Checker",
  category: "design",
  description: "Contrast Checker is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["contrast-checker", "contrast", "checker", "design", "contrast checker"],
  component: PlannedView,
};

export default tool;
