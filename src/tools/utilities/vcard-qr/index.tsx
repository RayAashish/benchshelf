import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Contact QR Code (vCard)"} />;
}

export const tool: Tool = {
  id: "vcard-qr",
  name: "Contact QR Code (vCard)",
  category: "utilities",
  description: "Contact QR Code (vCard) is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["vcard-qr", "vcard", "qr", "utilities", "contact qr code (vcard)"],
  component: PlannedView,
};

export default tool;
