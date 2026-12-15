import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"HTML Entity Encoder"} />;
}

export const tool: Tool = {
  id: "html-entities",
  name: "HTML Entity Encoder",
  category: "developer",
  description: "HTML Entity Encoder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["html-entities", "html", "entities", "developer", "html entity encoder"],
  component: PlannedView,
};

export default tool;
