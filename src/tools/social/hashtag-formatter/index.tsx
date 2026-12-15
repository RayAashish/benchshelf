import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Hashtag Formatter"} />;
}

export const tool: Tool = {
  id: "hashtag-formatter",
  name: "Hashtag Formatter",
  category: "social",
  description: "Hashtag Formatter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["hashtag-formatter", "hashtag", "formatter", "social", "hashtag formatter"],
  component: PlannedView,
};

export default tool;
