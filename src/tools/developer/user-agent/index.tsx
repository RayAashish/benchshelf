import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"User-Agent Inspector"} />;
}

export const tool: Tool = {
  id: "user-agent",
  name: "User-Agent Inspector",
  category: "developer",
  description: "User-Agent Inspector is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["user-agent", "user", "agent", "developer", "user-agent inspector"],
  component: PlannedView,
};

export default tool;
