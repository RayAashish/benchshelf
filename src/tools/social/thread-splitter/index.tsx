import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Thread Splitter"} />;
}

export const tool: Tool = {
  id: "thread-splitter",
  name: "Thread Splitter",
  category: "social",
  description: "Thread Splitter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["thread-splitter", "thread", "splitter", "social", "thread splitter"],
  component: PlannedView,
};

export default tool;
