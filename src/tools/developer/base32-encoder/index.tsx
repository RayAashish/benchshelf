import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Base32 Encoder"} />;
}

export const tool: Tool = {
  id: "base32-encoder",
  name: "Base32 Encoder",
  category: "developer",
  description: "Base32 Encoder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["base32-encoder", "base32", "encoder", "developer", "base32 encoder"],
  component: PlannedView,
};

export default tool;
