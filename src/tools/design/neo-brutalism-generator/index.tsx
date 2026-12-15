import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Neo-Brutalism Generator"} />;
}

export const tool: Tool = {
  id: "neo-brutalism-generator",
  name: "Neo-Brutalism Generator",
  category: "design",
  description: "Neo-Brutalism Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "neo-brutalism-generator",
    "neo",
    "brutalism",
    "generator",
    "design",
    "neo-brutalism generator",
  ],
  component: PlannedView,
};

export default tool;
