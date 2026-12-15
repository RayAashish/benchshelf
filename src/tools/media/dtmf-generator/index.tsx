import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"DTMF Tone Generator"} />;
}

export const tool: Tool = {
  id: "dtmf-generator",
  name: "DTMF Tone Generator",
  category: "media",
  description: "DTMF Tone Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["dtmf-generator", "dtmf", "generator", "media", "dtmf tone generator"],
  component: PlannedView,
};

export default tool;
