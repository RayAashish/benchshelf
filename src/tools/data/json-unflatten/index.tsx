import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON Unflatten"} />;
}

export const tool: Tool = {
  id: "json-unflatten",
  name: "JSON Unflatten",
  category: "data",
  description: "JSON Unflatten is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-unflatten", "json", "unflatten", "data", "json unflatten"],
  component: PlannedView,
};

export default tool;
