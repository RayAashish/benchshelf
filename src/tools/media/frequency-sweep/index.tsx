import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Frequency Sweep"} />;
}

export const tool: Tool = {
  id: "frequency-sweep",
  name: "Frequency Sweep",
  category: "media",
  description: "Frequency Sweep is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["frequency-sweep", "frequency", "sweep", "media", "frequency sweep"],
  component: PlannedView,
};

export default tool;
