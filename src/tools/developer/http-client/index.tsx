import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function ExcludedView() {
  return <PlannedToolPlaceholder name="HTTP Client (excluded — requires network requests)" />;
}

export const tool: Tool = {
  id: "http-client",
  name: "HTTP Client",
  category: "developer",
  description:
    "Excluded because sending live HTTP requests breaks the 100% local privacy guarantee.",
  status: "excluded",
  tier: "excluded",
  keywords: ["http", "request", "excluded"],
  component: ExcludedView,
};

export default tool;
