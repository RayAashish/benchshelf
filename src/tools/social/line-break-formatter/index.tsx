import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Line Break Formatter"} />;
}

export const tool: Tool = {
  id: "line-break-formatter",
  name: "Line Break Formatter",
  category: "social",
  description: "Line Break Formatter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "line-break-formatter",
    "line",
    "break",
    "formatter",
    "social",
    "line break formatter",
  ],
  component: PlannedView,
};

export default tool;
