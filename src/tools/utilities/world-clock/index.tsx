import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"World Clock"} />;
}

export const tool: Tool = {
  id: "world-clock",
  name: "World Clock",
  category: "utilities",
  description: "World Clock is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["world-clock", "world", "clock", "utilities", "world clock"],
  component: PlannedView,
};

export default tool;
