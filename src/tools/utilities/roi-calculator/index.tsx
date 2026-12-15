import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"ROI Calculator"} />;
}

export const tool: Tool = {
  id: "roi-calculator",
  name: "ROI Calculator",
  category: "utilities",
  description: "ROI Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["roi-calculator", "roi", "calculator", "utilities", "roi calculator"],
  component: PlannedView,
};

export default tool;
