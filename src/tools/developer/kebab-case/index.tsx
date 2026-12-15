import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Kebab Case"} />;
}

export const tool: Tool = {
  id: "kebab-case",
  name: "Kebab Case",
  category: "developer",
  description: "Kebab Case is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["kebab-case", "kebab", "case", "developer", "kebab case"],
  component: PlannedView,
};

export default tool;
