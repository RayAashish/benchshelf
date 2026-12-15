import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Fancy To Plain Text"} />;
}

export const tool: Tool = {
  id: "fancy-to-plain-text",
  name: "Fancy To Plain Text",
  category: "text",
  description: "Fancy To Plain Text is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["fancy-to-plain-text", "fancy", "to", "plain", "text", "fancy to plain text"],
  component: PlannedView,
};

export default tool;
