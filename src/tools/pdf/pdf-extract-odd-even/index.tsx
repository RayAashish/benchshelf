import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Extract Odd Even"} />;
}

export const tool: Tool = {
  id: "pdf-extract-odd-even",
  name: "PDF Extract Odd Even",
  category: "pdf",
  description: "PDF Extract Odd Even is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-extract-odd-even", "pdf", "extract", "odd", "even", "pdf extract odd even"],
  component: PlannedView,
};

export default tool;
