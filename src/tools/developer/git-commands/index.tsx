import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Git Command Reference"} />;
}

export const tool: Tool = {
  id: "git-commands",
  name: "Git Command Reference",
  category: "developer",
  description: "Git Command Reference is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["git-commands", "git", "commands", "developer", "git command reference"],
  component: PlannedView,
};

export default tool;
