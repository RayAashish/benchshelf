import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Job Keyword Matcher"} />;
}

export const tool: Tool = {
  id: "keyword-match",
  name: "Job Keyword Matcher",
  category: "career",
  description: "Job Keyword Matcher is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["keyword-match", "keyword", "match", "career", "job keyword matcher"],
  component: PlannedView,
};

export default tool;
