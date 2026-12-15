import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"HTML Decode"} />;
}

export const tool: Tool = {
  id: "html-decode",
  name: "HTML Decode",
  category: "developer",
  description: "HTML Decode is planned for a future release of Benchshelf.",
  status: "planned",
  aliasOf: "html-entities",
  keywords: ["html-decode", "html", "decode", "developer", "html decode"],
  component: PlannedView,
};

export default tool;
