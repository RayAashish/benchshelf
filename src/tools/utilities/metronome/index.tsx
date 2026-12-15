import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Metronome"} />;
}

export const tool: Tool = {
  id: "metronome",
  name: "Metronome",
  category: "utilities",
  description: "Metronome is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["metronome", "utilities"],
  component: PlannedView,
};

export default tool;
