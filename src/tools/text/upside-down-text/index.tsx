import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Upside Down Text"} />;
}

export const tool: Tool = {
  id: "upside-down-text",
  name: "Upside Down Text",
  category: "text",
  description: "Upside Down Text is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["upside-down-text", "upside", "down", "text", "upside down text"],
  component: PlannedView,
};

export default tool;
