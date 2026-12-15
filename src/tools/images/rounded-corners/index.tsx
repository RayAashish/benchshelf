import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Rounded Corners"} />;
}

export const tool: Tool = {
  id: "rounded-corners",
  name: "Rounded Corners",
  category: "images",
  description: "Rounded Corners is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["rounded-corners", "rounded", "corners", "images", "rounded corners"],
  component: PlannedView,
};

export default tool;
