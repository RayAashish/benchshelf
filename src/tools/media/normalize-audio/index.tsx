import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Normalize Audio"} />;
}

export const tool: Tool = {
  id: "normalize-audio",
  name: "Normalize Audio",
  category: "media",
  description: "Normalize Audio is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["normalize-audio", "normalize", "audio", "media", "normalize audio"],
  component: PlannedView,
};

export default tool;
