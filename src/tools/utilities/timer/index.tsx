import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Countdown Timer"} />;
}

export const tool: Tool = {
  id: "timer",
  name: "Countdown Timer",
  category: "utilities",
  description: "Countdown Timer is planned for a future release of Toolbox.",
  status: "planned",
  keywords: ["timer", "utilities", "countdown timer"],
  component: PlannedView,
};

export default tool;
