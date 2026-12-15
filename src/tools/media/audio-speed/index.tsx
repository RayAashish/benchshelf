import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Audio Speed"} />;
}

export const tool: Tool = {
  id: "audio-speed",
  name: "Audio Speed",
  category: "media",
  description: "Audio Speed is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["audio-speed", "audio", "speed", "media", "audio speed"],
  component: PlannedView,
};

export default tool;
