import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Letter / Emoji Favicon"} />;
}

export const tool: Tool = {
  id: "text-favicon",
  name: "Letter / Emoji Favicon",
  category: "images",
  description: "Letter / Emoji Favicon is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["text-favicon", "text", "favicon", "images", "letter / emoji favicon"],
  component: PlannedView,
};

export default tool;
