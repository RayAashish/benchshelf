import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Duplicate Word Finder"} />;
}

export const tool: Tool = {
  id: "duplicate-word-finder",
  name: "Duplicate Word Finder",
  category: "text",
  description: "Duplicate Word Finder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "duplicate-word-finder",
    "duplicate",
    "word",
    "finder",
    "text",
    "duplicate word finder",
  ],
  component: PlannedView,
};

export default tool;
