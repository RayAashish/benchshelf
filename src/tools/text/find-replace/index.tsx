import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Find Replace"} />;
}

export const tool: Tool = {
  id: "find-replace",
  name: "Find Replace",
  category: "text",
  description: "Find Replace is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["find-replace", "find", "replace", "text", "find replace"],
  component: PlannedView,
};

export default tool;
