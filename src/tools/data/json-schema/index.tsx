import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON Schema"} />;
}

export const tool: Tool = {
  id: "json-schema",
  name: "JSON Schema",
  category: "data",
  description: "JSON Schema is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-schema", "json", "schema", "data", "json schema"],
  component: PlannedView,
};

export default tool;
