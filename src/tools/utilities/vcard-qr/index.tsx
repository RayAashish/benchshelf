import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Build a scannable vCard contact QR code for business cards and badges.",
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
      toolId="vcard-qr"
      title="Contact QR Code (vCard)"
      description="Build a scannable vCard contact QR code for business cards and badges."
    />
  );
}

export const tool: Tool = {
  id: "vcard-qr",
  name: "Contact QR Code (vCard)",
  category: "utilities",
  description: "Build a scannable vCard contact QR code for business cards and badges.",
  status: "ready",

  keywords: ["vcard", "contact qr", "business card", "qr code"],
  guide: GUIDE,
  component: Component,
};
