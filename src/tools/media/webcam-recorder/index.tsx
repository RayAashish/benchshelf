import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Webcam Recorder"} />;
}

export const tool: Tool = {
  id: "webcam-recorder",
  name: "Webcam Recorder",
  category: "media",
  description: "Webcam Recorder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["webcam-recorder", "webcam", "recorder", "media", "webcam recorder"],
  component: PlannedView,
};

export default tool;
