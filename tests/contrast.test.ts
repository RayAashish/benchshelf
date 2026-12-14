import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { THEME_TOKENS } from "../src/core/theme";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(foreground: string, background: string): number {
  const l1 = relativeLuminance(foreground);
  const l2 = relativeLuminance(background);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe("WCAG AA color contrast across light and dark themes", () => {
  for (const themeName of ["light", "dark"] as const) {
    const tokens = THEME_TOKENS[themeName];
    const pairs: Array<[string, string, string]> = [
      ["text on bg", tokens.text, tokens.bg],
      ["text on surface", tokens.text, tokens.surface],
      ["text on surfaceSubtle", tokens.text, tokens.surfaceSubtle],
      ["text on accentTint", tokens.text, tokens.accentTint],
      ["text on successSurface", tokens.text, tokens.successSurface],
      ["muted on bg", tokens.muted, tokens.bg],
      ["muted on surface", tokens.muted, tokens.surface],
      ["muted on surfaceSubtle", tokens.muted, tokens.surfaceSubtle],
      ["accentText on accent", tokens.accentText, tokens.accent],
      ["accentText on accentHover", tokens.accentText, tokens.accentHover],
      ["accentTintText on accentTint", tokens.accentTintText, tokens.accentTint],
      ["accentTintText on bg", tokens.accentTintText, tokens.bg],
      ["accentTintText on surface", tokens.accentTintText, tokens.surface],
      ["successText on successSurface", tokens.successText, tokens.successSurface],
      ["errorText on errorSurface", tokens.errorText, tokens.errorSurface],
      ["btnDarkText on btnDarkBg", tokens.btnDarkText, tokens.btnDarkBg],
    ];

    it(`${themeName} theme passes WCAG AA (>= 4.5:1) for all text/background pairs`, () => {
      for (const [label, fg, bg] of pairs) {
        const ratio = contrastRatio(fg, bg);
        expect(
          ratio,
          `${themeName} ${label} (${fg} on ${bg}) = ${ratio.toFixed(2)}`
        ).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  it("keeps tokens.css synchronized with THEME_TOKENS", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "src/styles/tokens.css"), "utf8");
    expect(css.toLowerCase()).toContain(THEME_TOKENS.light.bg.toLowerCase());
    expect(css.toLowerCase()).toContain(THEME_TOKENS.light.accent.toLowerCase());
    expect(css.toLowerCase()).toContain(THEME_TOKENS.dark.bg.toLowerCase());
    expect(css.toLowerCase()).toContain(THEME_TOKENS.dark.accent.toLowerCase());
  });
});
