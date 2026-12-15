import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"QR Scanner"} />;
}

export const tool: Tool = {
  id: "qr-scanner",
  name: "QR Scanner",
  category: "utilities",
  description: "QR Scanner is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["qr-scanner", "qr", "scanner", "utilities", "qr scanner"],
  component: PlannedView,
};

export default tool;
