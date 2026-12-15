import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Encrypt File"} />;
}

export const tool: Tool = {
  id: "encrypt-file",
  name: "Encrypt File",
  category: "files",
  description: "Encrypt File is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["encrypt-file", "encrypt", "file", "files", "encrypt file"],
  component: PlannedView,
};

export default tool;
