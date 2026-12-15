import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Small Caps Text"} />;
}

export const tool: Tool = {
  id: "small-caps-text",
  name: "Small Caps Text",
  category: "text",
  description: "Small Caps Text is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["small-caps-text", "small", "caps", "text", "small caps text"],
  component: PlannedView,
};

export default tool;
