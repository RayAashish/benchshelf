import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Hex Encoder"} />;
}

export const tool: Tool = {
  id: "hex-encoder",
  name: "Hex Encoder",
  category: "developer",
  description: "Hex Encoder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["hex-encoder", "hex", "encoder", "developer", "hex encoder"],
  component: PlannedView,
};

export default tool;
