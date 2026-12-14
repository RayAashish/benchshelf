import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Time Calculator"} />;
}

export const tool: Tool = {
  id: "time-calculator",
  name: "Time Calculator",
  category: "utilities",
  description: "Time Calculator is planned for a future release of Toolbox.",
  status: "planned",
  keywords: ["time-calculator", "time", "calculator", "utilities", "time calculator"],
  component: PlannedView,
};

export default tool;
