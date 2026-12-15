import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"PDF Sign"} />;
}

export const tool: Tool = {
  id: "pdf-sign",
  name: "PDF Sign",
  category: "pdf",
  description: "PDF Sign is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-sign", "pdf", "sign", "pdf sign"],
  component: PlannedView,
};

export default tool;
