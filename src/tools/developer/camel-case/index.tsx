import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Camel Case"} />;
}

export const tool: Tool = {
  id: "camel-case",
  name: "Camel Case",
  category: "developer",
  description: "Camel Case is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["camel-case", "camel", "case", "developer", "camel case"],
  component: PlannedView,
};

export default tool;
