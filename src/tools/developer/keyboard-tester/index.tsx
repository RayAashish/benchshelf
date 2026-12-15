import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Keyboard Inspector"} />;
}

export const tool: Tool = {
  id: "keyboard-tester",
  name: "Keyboard Inspector",
  category: "developer",
  description: "Keyboard Inspector is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["keyboard-tester", "keyboard", "tester", "developer", "keyboard inspector"],
  component: PlannedView,
};

export default tool;
