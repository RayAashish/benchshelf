import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Secret Key Generator"} />;
}

export const tool: Tool = {
  id: "secret-generator",
  name: "Secret Key Generator",
  category: "developer",
  description: "Secret Key Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["secret-generator", "secret", "generator", "developer", "secret key generator"],
  component: PlannedView,
};

export default tool;
