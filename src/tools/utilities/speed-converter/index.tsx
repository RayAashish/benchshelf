import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Speed Converter"} />;
}

export const tool: Tool = {
  id: "speed-converter",
  name: "Speed Converter",
  category: "utilities",
  description: "Speed Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["speed-converter", "speed", "converter", "utilities", "speed converter"],
  component: PlannedView,
};

export default tool;
