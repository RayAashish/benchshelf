import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Random Base64 Key"} />;
}

export const tool: Tool = {
  id: "random-base64",
  name: "Random Base64 Key",
  category: "security",
  description: "Random Base64 Key is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["random-base64", "random", "base64", "security", "random base64 key"],
  component: PlannedView,
};

export default tool;
