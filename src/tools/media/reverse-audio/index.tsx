import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Reverse Audio"} />;
}

export const tool: Tool = {
  id: "reverse-audio",
  name: "Reverse Audio",
  category: "media",
  description: "Reverse Audio is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["reverse-audio", "reverse", "audio", "media", "reverse audio"],
  component: PlannedView,
};

export default tool;
