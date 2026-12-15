import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JSON Diff"} />;
}

export const tool: Tool = {
  id: "json-diff",
  name: "JSON Diff",
  category: "data",
  description: "JSON Diff is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["json-diff", "json", "diff", "data", "json diff"],
  component: PlannedView,
};

export default tool;
