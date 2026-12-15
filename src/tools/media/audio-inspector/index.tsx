import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Audio Inspector"} />;
}

export const tool: Tool = {
  id: "audio-inspector",
  name: "Audio Inspector",
  category: "media",
  description: "Audio Inspector is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["audio-inspector", "audio", "inspector", "media", "audio inspector"],
  component: PlannedView,
};

export default tool;
