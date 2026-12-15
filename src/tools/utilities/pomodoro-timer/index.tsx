import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Pomodoro Timer"} />;
}

export const tool: Tool = {
  id: "pomodoro-timer",
  name: "Pomodoro Timer",
  category: "utilities",
  description: "Pomodoro Timer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pomodoro-timer", "pomodoro", "timer", "utilities", "pomodoro timer"],
  component: PlannedView,
};

export default tool;
