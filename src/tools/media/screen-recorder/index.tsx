import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Screen Recorder"} />;
}

export const tool: Tool = {
  id: "screen-recorder",
  name: "Screen Recorder",
  category: "media",
  description: "Screen Recorder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["screen-recorder", "screen", "recorder", "media", "screen recorder"],
  component: PlannedView,
};

export default tool;
