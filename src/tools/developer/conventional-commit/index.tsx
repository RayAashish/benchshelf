import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Conventional Commit Builder"} />;
}

export const tool: Tool = {
  id: "conventional-commit",
  name: "Conventional Commit Builder",
  category: "developer",
  description: "Conventional Commit Builder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "conventional-commit",
    "conventional",
    "commit",
    "developer",
    "conventional commit builder",
  ],
  component: PlannedView,
};

export default tool;
