import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Convert pixel dimensions to physical display density and print inches/cm.",
  steps: [
    "Enter width, height, screen diagonal, and print DPI.",
    "Inspect PPI density, aspect ratio, and print size automatically.",
    "Adjust Print DPI (300 for photos, 72–150 for posters).",
  ],
  tips: [
    "Retina/HiDPI displays typically sit above 210 PPI.",
    "300 DPI is standard for crisp photo prints.",
  ],
  goodToKnow: "All calculations run instantaneously offline.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="dpi-calculator"
      title="DPI & Print Size"
      description="Compute screen PPI, aspect ratio, megapixels, and physical print dimensions at any DPI."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "dpi-calculator",
  name: "DPI & Print Size",
  category: "design",
  description:
    "Compute screen PPI, aspect ratio, megapixels, and physical print dimensions at any DPI.",
  status: "ready",

  keywords: ["dpi", "ppi", "print size", "resolution", "aspect ratio", "megapixels"],
  guide: GUIDE,
  component: Component,
};
