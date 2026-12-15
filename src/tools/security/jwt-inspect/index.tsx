import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Token Inspector"} />;
}

export const tool: Tool = {
  id: "jwt-inspect",
  name: "Token Inspector",
  category: "security",
  description: "Token Inspector is planned for a future release of Benchshelf.",
  status: "planned",
  aliasOf: "jwt-decoder",
  keywords: ["jwt-inspect", "jwt", "inspect", "security", "token inspector"],
  component: PlannedView,
};

export default tool;
