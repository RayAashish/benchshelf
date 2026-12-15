import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Encrypt Text"} />;
}

export const tool: Tool = {
  id: "encrypt-text",
  name: "Encrypt Text",
  category: "text",
  description: "Encrypt Text is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["encrypt-text", "encrypt", "text", "encrypt text"],
  component: PlannedView,
};

export default tool;
