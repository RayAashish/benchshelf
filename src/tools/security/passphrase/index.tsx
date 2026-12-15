import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Passphrase Generator"} />;
}

export const tool: Tool = {
  id: "passphrase",
  name: "Passphrase Generator",
  category: "security",
  description: "Passphrase Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["passphrase", "security", "passphrase generator"],
  component: PlannedView,
};

export default tool;
