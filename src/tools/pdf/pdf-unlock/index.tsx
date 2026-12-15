import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Unlock PDF"} />;
}

export const tool: Tool = {
  id: "pdf-unlock",
  name: "Unlock PDF",
  category: "pdf",
  description: "Unlock PDF is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-unlock", "pdf", "unlock", "unlock pdf"],
  component: PlannedView,
};

export default tool;
