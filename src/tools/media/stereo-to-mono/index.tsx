import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Stereo to Mono"} />;
}

export const tool: Tool = {
  id: "stereo-to-mono",
  name: "Stereo to Mono",
  category: "media",
  description: "Stereo to Mono is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["stereo-to-mono", "stereo", "to", "mono", "media", "stereo to mono"],
  component: PlannedView,
};

export default tool;
