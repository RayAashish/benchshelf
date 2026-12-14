import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"HTML Decode"} />;
}

export const tool: Tool = {
  id: "html-decode",
  name: "HTML Decode",
  category: "developer",
  description: "HTML Decode is planned for a future release of Toolbox.",
  status: "planned",
  keywords: ["html-decode", "html", "decode", "developer", "html decode"],
  component: PlannedView,
};

export default tool;
