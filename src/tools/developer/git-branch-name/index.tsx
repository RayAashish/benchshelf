import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Git Branch Name Generator"} />;
}

export const tool: Tool = {
  id: "git-branch-name",
  name: "Git Branch Name Generator",
  category: "developer",
  description: "Git Branch Name Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["git-branch-name", "git", "branch", "name", "developer", "git branch name generator"],
  component: PlannedView,
};

export default tool;
