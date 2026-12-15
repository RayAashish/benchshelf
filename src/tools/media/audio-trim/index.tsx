import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Audio Trimmer"} />;
}

export const tool: Tool = {
  id: "audio-trim",
  name: "Audio Trimmer",
  category: "media",
  description: "Audio Trimmer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["audio-trim", "audio", "trim", "media", "audio trimmer"],
  component: PlannedView,
};

export default tool;
