import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Remove Duplicate Lines (Text)"} />;
}

export const tool: Tool = {
  id: "remove-duplicate-lines",
  name: "Remove Duplicate Lines (Text)",
  category: "text",
  description: "Remove Duplicate Lines (Text) is planned for a future release of Benchshelf.",
  status: "planned",
  aliasOf: "unique-lines",
  keywords: [
    "remove-duplicate-lines",
    "remove",
    "duplicate",
    "lines",
    "text",
    "remove duplicate lines (text)",
  ],
  component: PlannedView,
};

export default tool;
