import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Webcam Photo"} />;
}

export const tool: Tool = {
  id: "webcam-photo",
  name: "Webcam Photo",
  category: "images",
  description: "Webcam Photo is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["webcam-photo", "webcam", "photo", "images", "webcam photo"],
  component: PlannedView,
};

export default tool;
