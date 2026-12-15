import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON Studio"} />;
}

export const tool: Tool = {
  id: "json-studio",
  name: "JSON Studio",
  category: "data",
  description: "JSON Studio is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-studio", "json", "studio", "data", "json studio"],
  component: PlannedView,
};

export default tool;
