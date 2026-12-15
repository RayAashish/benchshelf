import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON Sort Keys"} />;
}

export const tool: Tool = {
  id: "json-sort-keys",
  name: "JSON Sort Keys",
  category: "data",
  description: "JSON Sort Keys is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-sort-keys", "json", "sort", "keys", "data", "json sort keys"],
  component: PlannedView,
};

export default tool;
