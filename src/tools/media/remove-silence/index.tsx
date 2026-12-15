import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Remove Silence"} />;
}

export const tool: Tool = {
  id: "remove-silence",
  name: "Remove Silence",
  category: "media",
  description: "Remove Silence is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["remove-silence", "remove", "silence", "media", "remove silence"],
  component: PlannedView,
};

export default tool;
