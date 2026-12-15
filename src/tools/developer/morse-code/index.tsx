import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Morse Code"} />;
}

export const tool: Tool = {
  id: "morse-code",
  name: "Morse Code",
  category: "developer",
  description: "Morse Code is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["morse-code", "morse", "code", "developer", "morse code"],
  component: PlannedView,
};

export default tool;
