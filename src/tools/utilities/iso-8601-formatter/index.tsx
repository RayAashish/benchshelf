import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"ISO 8601 Formatter"} />;
}

export const tool: Tool = {
  id: "iso-8601-formatter",
  name: "ISO 8601 Formatter",
  category: "utilities",
  description: "ISO 8601 Formatter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["iso-8601-formatter", "iso", "8601", "formatter", "utilities", "iso 8601 formatter"],
  component: PlannedView,
};

export default tool;
