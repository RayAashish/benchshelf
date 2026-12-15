import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Hex Decoder"} />;
}

export const tool: Tool = {
  id: "hex-decoder",
  name: "Hex Decoder",
  category: "developer",
  description: "Hex Decoder is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["hex-decoder", "hex", "decoder", "developer", "hex decoder"],
  component: PlannedView,
};

export default tool;
