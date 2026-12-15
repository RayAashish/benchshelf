import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Batch Rename"} />;
}

export const tool: Tool = {
  id: "batch-rename",
  name: "Batch Rename",
  category: "files",
  description: "Batch Rename is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["batch-rename", "batch", "rename", "files", "batch rename"],
  component: PlannedView,
};

export default tool;
