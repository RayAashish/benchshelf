import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Regex Match Extractor"} />;
}

export const tool: Tool = {
  id: "regex-match-extractor",
  name: "Regex Match Extractor",
  category: "developer",
  description: "Regex Match Extractor is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "regex-match-extractor",
    "regex",
    "match",
    "extractor",
    "developer",
    "regex match extractor",
  ],
  component: PlannedView,
};

export default tool;
