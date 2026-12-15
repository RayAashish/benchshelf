import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Create many QR code images at once from a CSV or list of links.",
  steps: [
    "Paste CSV rows (or click Run locally with the sample).",
    "Wait a second while PNG QR codes generate.",
    "Save the ready qr-batch-pack.zip archive.",
  ],
  tips: [
    "If row 1 is 'url', 'link', or 'label', it is skipped automatically as a header.",
    "Each QR file inside the ZIP includes the row number and slugified label.",
  ],
  goodToKnow: "Everything generates locally using bundled QR rendering.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="batch-csv-qr"
      title="Batch CSV QR Generator"
      description="Turn every row of a CSV list into separate named PNG QR codes packed inside one ZIP."
    />
  );
}

export const tool: Tool = {
  id: "batch-csv-qr",
  name: "Batch CSV QR Generator",
  category: "utilities",
  description:
    "Turn every row of a CSV list into separate named PNG QR codes packed inside one ZIP.",
  status: "ready",
  accepts: [".csv"],
  keywords: ["batch qr", "csv qr", "bulk qr code", "zip qr"],
  guide: GUIDE,
  component: Component,
};
