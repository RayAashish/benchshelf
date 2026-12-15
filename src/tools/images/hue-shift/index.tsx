import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Hue Shift"} />;
}

export const tool: Tool = {
  id: "hue-shift",
  name: "Hue Shift",
  category: "images",
  description: "Hue Shift is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["hue-shift", "hue", "shift", "images", "hue shift"],
  component: PlannedView,
};

export default tool;
