import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Split Bill Calculator"} />;
}

export const tool: Tool = {
  id: "split-bill",
  name: "Split Bill Calculator",
  category: "utilities",
  description: "Split Bill Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["split-bill", "split", "bill", "utilities", "split bill calculator"],
  component: PlannedView,
};

export default tool;
