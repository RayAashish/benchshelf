import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"ZIP Browser"} />;
}

export const tool: Tool = {
  id: "zip-browser",
  name: "ZIP Browser",
  category: "files",
  description: "ZIP Browser is planned for a future release of Benchshelf.",
  status: "planned",
  aliasOf: "zip-extract",
  keywords: ["zip-browser", "zip", "browser", "files", "zip browser"],
  component: PlannedView,
};

export default tool;
