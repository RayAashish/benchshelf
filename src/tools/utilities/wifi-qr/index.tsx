import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Create a scannable Wi-Fi QR code so guests can join your network offline.",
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
      toolId="wifi-qr"
      title="Wi-Fi QR Code"
      description="Create a scannable Wi-Fi QR code so guests can join your network offline."
    />
  );
}

export const tool: Tool = {
  id: "wifi-qr",
  name: "Wi-Fi QR Code",
  category: "utilities",
  description: "Create a scannable Wi-Fi QR code so guests can join your network offline.",
  status: "ready",

  keywords: ["wifi qr", "guest wifi", "qr code", "network share"],
  guide: GUIDE,
  component: Component,
};
