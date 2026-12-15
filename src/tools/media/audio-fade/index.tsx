import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Audio Fade"} />;
}

export const tool: Tool = {
  id: "audio-fade",
  name: "Audio Fade",
  category: "media",
  description: "Audio Fade is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["audio-fade", "audio", "fade", "media", "audio fade"],
  component: PlannedView,
};

export default tool;
