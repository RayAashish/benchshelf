import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Regex Splitter"} />;
}

export const tool: Tool = {
  id: "regex-splitter",
  name: "Regex Splitter",
  category: "developer",
  description: "Regex Splitter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["regex-splitter", "regex", "splitter", "developer", "regex splitter"],
  component: PlannedView,
};

export default tool;
