import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Sentence Case"} />;
}

export const tool: Tool = {
  id: "sentence-case",
  name: "Sentence Case",
  category: "developer",
  description: "Sentence Case is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["sentence-case", "sentence", "case", "developer", "sentence case"],
  component: PlannedView,
};

export default tool;
