import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"HTTP Status Codes"} />;
}

export const tool: Tool = {
  id: "http-status",
  name: "HTTP Status Codes",
  category: "developer",
  description: "HTTP Status Codes is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["http-status", "http", "status", "developer", "http status codes"],
  component: PlannedView,
};

export default tool;
