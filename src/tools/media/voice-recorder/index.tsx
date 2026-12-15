import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Voice Recorder"} />;
}

export const tool: Tool = {
  id: "voice-recorder",
  name: "Voice Recorder",
  category: "media",
  description: "Voice Recorder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["voice-recorder", "voice", "recorder", "media", "voice recorder"],
  component: PlannedView,
};

export default tool;
