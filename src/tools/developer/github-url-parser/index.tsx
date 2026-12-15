import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"GitHub URL Parser"} />;
}

export const tool: Tool = {
  id: "github-url-parser",
  name: "GitHub URL Parser",
  category: "developer",
  description: "GitHub URL Parser is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["github-url-parser", "github", "url", "parser", "developer", "github url parser"],
  component: PlannedView,
};

export default tool;
