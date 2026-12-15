import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"SemVer Parser"} />;
}

export const tool: Tool = {
  id: "semver-parser",
  name: "SemVer Parser",
  category: "developer",
  description: "SemVer Parser is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["semver-parser", "semver", "parser", "developer", "semver parser"],
  component: PlannedView,
};

export default tool;
