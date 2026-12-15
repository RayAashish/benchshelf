import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Cover Letter Layout"} />;
}

export const tool: Tool = {
  id: "cover-letter",
  name: "Cover Letter Layout",
  category: "career",
  description: "Cover Letter Layout is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["cover-letter", "cover", "letter", "career", "cover letter layout"],
  component: PlannedView,
};

export default tool;
