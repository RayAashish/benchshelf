import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"RSA Key Generator"} />;
}

export const tool: Tool = {
  id: "rsa-key-generator",
  name: "RSA Key Generator",
  category: "developer",
  description: "RSA Key Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["rsa-key-generator", "rsa", "key", "generator", "developer", "rsa key generator"],
  component: PlannedView,
};

export default tool;
