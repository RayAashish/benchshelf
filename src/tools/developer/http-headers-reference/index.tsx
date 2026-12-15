import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"HTTP Headers Reference"} />;
}

export const tool: Tool = {
  id: "http-headers-reference",
  name: "HTTP Headers Reference",
  category: "developer",
  description: "HTTP Headers Reference is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "http-headers-reference",
    "http",
    "headers",
    "reference",
    "developer",
    "http headers reference",
  ],
  component: PlannedView,
};

export default tool;
