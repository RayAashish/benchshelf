import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { parseColorString } from "../../../core/engines/colorEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert & check color"
      inputLabel="COLOR (#HEX, RGB, HSL)"
      exampleInput="#2F5BEA"
      run={({ input }) => {
        const c = parseColorString(input);
        return {
          output: `HEX: ${c.hex}\nRGB: ${c.rgbCss}\nHSL: ${c.hslCss}\nCMYK: ${c.cmyk.c}%, ${c.cmyk.m}%, ${c.cmyk.y}%, ${c.cmyk.k}%\nContrast on White: ${c.contrastOnWhite.toFixed(2)}:1\nContrast on Black: ${c.contrastOnBlack.toFixed(2)}:1`,
          summary: `${c.hex} · White contrast ${c.contrastOnWhite.toFixed(2)}:1`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "color-tools",
  name: "Color Picker",
  category: "developer",
  description: "Inspect HEX, RGB, HSL, CMYK, and WCAG contrast ratios for any color value.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["color picker converter", "hex rgb hsl cmyk", "wcag contrast check"],
  guide: {
    whatItDoes:
      "Parses #HEX, rgb(), or hsl() colors into every web/print space plus contrast scores.",
    steps: ["Enter #2F5BEA or rgb(47, 91, 234).", "Click Convert color."],
    tips: ["4.5:1 or higher contrast passes WCAG AA body text."],
    goodToKnow: "Reuses Benchshelf's offline color engine cleanly.",
  },
  component: ToolView,
};
