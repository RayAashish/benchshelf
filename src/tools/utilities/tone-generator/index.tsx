import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Tone Generator"} />;
}

export const tool: Tool = {
  id: "tone-generator",
  name: "Tone Generator",
  category: "utilities",
  description: "Tone Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["tone-generator", "tone", "generator", "utilities", "tone generator"],
  component: PlannedView,
};

export default tool;
