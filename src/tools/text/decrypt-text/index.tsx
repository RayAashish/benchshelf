import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Decrypt Text"} />;
}

export const tool: Tool = {
  id: "decrypt-text",
  name: "Decrypt Text",
  category: "text",
  description: "Decrypt Text is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["decrypt-text", "decrypt", "text", "decrypt text"],
  component: PlannedView,
};

export default tool;
