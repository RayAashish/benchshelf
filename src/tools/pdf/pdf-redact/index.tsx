import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Redact PDF (secure)"} />;
}

export const tool: Tool = {
  id: "pdf-redact",
  name: "Redact PDF (secure)",
  category: "pdf",
  description: "Redact PDF (secure) is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pdf-redact", "pdf", "redact", "redact pdf (secure)"],
  component: PlannedView,
};

export default tool;
