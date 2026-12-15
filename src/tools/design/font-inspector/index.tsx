import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Read embedded metadata and SFNT tables directly from local font files.",
  steps: [
    "Drop or choose a .ttf, .otf, .woff, or .woff2 file.",
    "View family name, subfamily, glyph count, units per em, and designer.",
    "Inspect raw SFNT table tags offline.",
  ],
  tips: [
    "Check license info embedded inside fonts before bundling them.",
    "Your font file never leaves your computer.",
  ],
  goodToKnow: "Reads SFNT binary headers safely without installing fonts onto your system.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="font-inspector"
      title="Font Inspector"
      description="Inspect TTF, OTF, WOFF, and WOFF2 font files locally for family name, weight, and glyph count."
      accepts={[".ttf", ".otf", ".woff", ".woff2"]}
    />
  );
}

export const tool: Tool = {
  id: "font-inspector",
  name: "Font Inspector",
  category: "design",
  description:
    "Inspect TTF, OTF, WOFF, and WOFF2 font files locally for family name, weight, and glyph count.",
  status: "ready",
  accepts: [".ttf", ".otf", ".woff", ".woff2"],
  keywords: ["font inspector", "ttf", "otf", "woff", "woff2", "glyphs", "metadata"],
  guide: GUIDE,
  component: Component,
};
