import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"QR Generator"} />;
}

export const tool: Tool = {
  id: "qr-generator",
  name: "QR Generator",
  category: "utilities",
  description: "QR Generator is planned for a future release of Benchshelf.",
  status: "planned",
  aliasOf: "qr",
  keywords: ["qr-generator", "qr", "generator", "utilities", "qr generator"],
  component: PlannedView,
};

export default tool;
