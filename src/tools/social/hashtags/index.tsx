import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Hashtag Organizer"} />;
}

export const tool: Tool = {
  id: "hashtags",
  name: "Hashtag Organizer",
  category: "social",
  description: "Hashtag Organizer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["hashtags", "social", "hashtag organizer"],
  component: PlannedView,
};

export default tool;
