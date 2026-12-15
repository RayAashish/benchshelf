import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Countdown"} />;
}

export const tool: Tool = {
  id: "countdown-timer",
  name: "Countdown",
  category: "utilities",
  description: "Countdown is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["countdown-timer", "countdown", "timer", "utilities"],
  component: PlannedView,
};

export default tool;
