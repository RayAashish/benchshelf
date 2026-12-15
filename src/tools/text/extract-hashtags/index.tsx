import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Extract Hashtags"} />;
}

export const tool: Tool = {
  id: "extract-hashtags",
  name: "Extract Hashtags",
  category: "text",
  description: "Extract Hashtags is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["extract-hashtags", "extract", "hashtags", "text", "extract hashtags"],
  component: PlannedView,
};

export default tool;
