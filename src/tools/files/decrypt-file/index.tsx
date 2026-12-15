import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Decrypt File"} />;
}

export const tool: Tool = {
  id: "decrypt-file",
  name: "Decrypt File",
  category: "files",
  description: "Decrypt File is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["decrypt-file", "decrypt", "file", "files", "decrypt file"],
  component: PlannedView,
};

export default tool;
