import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"MIME Type Lookup"} />;
}

export const tool: Tool = {
  id: "mime-lookup",
  name: "MIME Type Lookup",
  category: "developer",
  description: "MIME Type Lookup is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["mime-lookup", "mime", "lookup", "developer", "mime type lookup"],
  component: PlannedView,
};

export default tool;
