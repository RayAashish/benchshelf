import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"SemVer Calculator"} />;
}

export const tool: Tool = {
  id: "semver-calculator",
  name: "SemVer Calculator",
  category: "developer",
  description: "SemVer Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["semver-calculator", "semver", "calculator", "developer", "semver calculator"],
  component: PlannedView,
};

export default tool;
