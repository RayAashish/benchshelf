import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"JWT Generator / Signer"} />;
}

export const tool: Tool = {
  id: "jwt-generator",
  name: "JWT Generator / Signer",
  category: "developer",
  description: "JWT Generator / Signer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["jwt-generator", "jwt", "generator", "developer", "jwt generator / signer"],
  component: PlannedView,
};

export default tool;
