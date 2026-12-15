import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Repeated Phrase Finder"} />;
}

export const tool: Tool = {
  id: "repeated-phrase-finder",
  name: "Repeated Phrase Finder",
  category: "text",
  description: "Repeated Phrase Finder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "repeated-phrase-finder",
    "repeated",
    "phrase",
    "finder",
    "text",
    "repeated phrase finder",
  ],
  component: PlannedView,
};

export default tool;
