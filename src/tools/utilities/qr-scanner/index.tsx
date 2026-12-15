import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Decode QR code images locally without opening links automatically or uploading photos.",
  steps: [
    "Enter or adjust your inputs in step 1.",
    "Review the live preview or run the action.",
    "Copy or save your result locally.",
  ],
  tips: ["Everything works with Wi-Fi turned off.", "Original files remain untouched."],
  goodToKnow: "All generation, decoding, timers, and randomness execute strictly on your computer.",
};

export function Component() {
  return (
    <UtilitiesInteractiveView
      toolId="qr-scanner"
      title="QR Scanner"
      description="Decode QR code images locally without opening links automatically or uploading photos."
    />
  );
}

export const tool: Tool = {
  id: "qr-scanner",
  name: "QR Scanner",
  category: "utilities",
  description:
    "Decode QR code images locally without opening links automatically or uploading photos.",
  status: "ready",
  accepts: [".png", ".jpg", ".jpeg", ".webp"],
  keywords: ["qr scanner", "decode qr", "read qr code", "qr reader"],
  guide: GUIDE,
  component: Component,
};
