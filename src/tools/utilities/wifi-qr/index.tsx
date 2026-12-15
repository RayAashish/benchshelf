import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Wi-Fi QR Code"} />;
}

export const tool: Tool = {
  id: "wifi-qr",
  name: "Wi-Fi QR Code",
  category: "utilities",
  description: "Wi-Fi QR Code is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["wifi-qr", "wifi", "qr", "utilities", "wi-fi qr code"],
  component: PlannedView,
};

export default tool;
