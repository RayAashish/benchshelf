import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Shadow Generator"} />;
}

export const tool: Tool = {
  id: "shadow",
  name: "Shadow Generator",
  category: "design",
  description: "Shadow Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["shadow", "design", "shadow generator"],
  component: PlannedView,
};

export default tool;
