import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"SSH Key Generator"} />;
}

export const tool: Tool = {
  id: "ssh-key-generator",
  name: "SSH Key Generator",
  category: "developer",
  description: "SSH Key Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["ssh-key-generator", "ssh", "key", "generator", "developer", "ssh key generator"],
  component: PlannedView,
};

export default tool;
