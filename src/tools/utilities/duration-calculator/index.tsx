import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Duration Calculator"} />;
}

export const tool: Tool = {
  id: "duration-calculator",
  name: "Duration Calculator",
  category: "utilities",
  description: "Duration Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["duration-calculator", "duration", "calculator", "utilities", "duration calculator"],
  component: PlannedView,
};

export default tool;
