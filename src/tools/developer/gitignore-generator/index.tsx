import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Gitignore Generator"} />;
}

export const tool: Tool = {
  id: "gitignore-generator",
  name: "Gitignore Generator",
  category: "developer",
  description: "Gitignore Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["gitignore-generator", "gitignore", "generator", "developer", "gitignore generator"],
  component: PlannedView,
};

export default tool;
