import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON Minifier"} />;
}

export const tool: Tool = {
  id: "json-minifier",
  name: "JSON Minifier",
  category: "data",
  description: "JSON Minifier is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-minifier", "json", "minifier", "data", "json minifier"],
  component: PlannedView,
};

export default tool;
