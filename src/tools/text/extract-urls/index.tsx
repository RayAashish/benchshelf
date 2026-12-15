import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Extract Urls"} />;
}

export const tool: Tool = {
  id: "extract-urls",
  name: "Extract Urls",
  category: "text",
  description: "Extract Urls is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["extract-urls", "extract", "urls", "text", "extract urls"],
  component: PlannedView,
};

export default tool;
