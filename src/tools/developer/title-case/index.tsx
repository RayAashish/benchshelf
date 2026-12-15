import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Title Case"} />;
}

export const tool: Tool = {
  id: "title-case",
  name: "Title Case",
  category: "developer",
  description: "Title Case is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["title-case", "title", "case", "developer", "title case"],
  component: PlannedView,
};

export default tool;
