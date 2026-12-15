import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Audio Converter"} />;
}

export const tool: Tool = {
  id: "audio-converter",
  name: "Audio Converter",
  category: "media",
  description: "Audio Converter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["audio-converter", "audio", "converter", "media", "audio converter"],
  component: PlannedView,
};

export default tool;
