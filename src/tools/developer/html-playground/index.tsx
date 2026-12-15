import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"HTML / CSS / JS Playground"} />;
}

export const tool: Tool = {
  id: "html-playground",
  name: "HTML / CSS / JS Playground",
  category: "developer",
  description: "HTML / CSS / JS Playground is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["html-playground", "html", "playground", "developer", "html / css / js playground"],
  component: PlannedView,
};

export default tool;
