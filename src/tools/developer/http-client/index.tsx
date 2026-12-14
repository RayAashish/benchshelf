import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"HTTP Client"} />;
}

export const tool: Tool = {
  id: "http-client",
  name: "HTTP Client",
  category: "developer",
  description: "HTTP Client is planned for a future release of Toolbox.",
  status: "planned",
  keywords: ["http-client", "http", "client", "developer", "http client"],
  component: PlannedView,
};

export default tool;
